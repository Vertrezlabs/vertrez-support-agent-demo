import { ticketStore } from './ticketStore';
import { docStore } from './vectorStore';
import { embedText } from './embeddings';
import { classifyTicket, draftReply, summarizeThread } from './llm';
import {
  CONFIDENCE_HIGH,
  CONFIDENCE_LOW,
  LONG_THREAD_CHAR_THRESHOLD,
  MIN_RETRIEVAL_SIMILARITY,
  RETRIEVE_TOP_K,
} from './config';
import type {
  AssigneeTeam,
  ConfidenceBand,
  RetrievedSource,
  RouteSuggestion,
  SimilarTicket,
  Ticket,
  TicketCategory,
  TriageResult,
} from '@/types';

// ---------------------------------------------------------------------------
// Routing — simple category → team mapping with tag derivation. In production
// this is where SLA, customer-tier, or round-robin logic would live.
// ---------------------------------------------------------------------------

const TEAM_BY_CATEGORY: Record<TicketCategory, AssigneeTeam> = {
  Billing: 'Billing',
  Technical: 'Engineering',
  Bug: 'Engineering',
  'Feature request': 'Product',
  Account: 'Success',
  Other: 'Triage',
};

function deriveRoute(
  category: TicketCategory,
  sources: RetrievedSource[],
): RouteSuggestion {
  const team = TEAM_BY_CATEGORY[category];
  // Tag with the top retrieved doc names (deduped, top 2) so the assignee gets
  // a hint about which area of product the question lives in.
  const tags = Array.from(
    new Set(sources.slice(0, 2).map((s) => s.documentName)),
  ).map((d) => d.replace(/\.md$/, '').replace(/^\d+-/, ''));
  return { team, tags };
}

// ---------------------------------------------------------------------------
// Similar-ticket detection — compare against other tickets in the store using
// the same embedding we computed for retrieval. Cheap because no extra
// embeddings are required.
// ---------------------------------------------------------------------------

function dot(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

const SIMILAR_THRESHOLD = 0.6;

function findSimilar(
  currentId: string,
  currentEmbedding: number[],
  allTickets: Ticket[],
  ticketEmbeddings: Map<string, number[]>,
): SimilarTicket[] {
  const matches: SimilarTicket[] = [];
  for (const t of allTickets) {
    if (t.id === currentId) continue;
    const emb = ticketEmbeddings.get(t.id);
    if (!emb) continue;
    const sim = dot(currentEmbedding, emb);
    if (sim < SIMILAR_THRESHOLD) continue;
    matches.push({
      id: t.id,
      subject: t.subject,
      similarity: sim,
      category: t.triage?.classification.category ?? null,
      status: t.decision,
    });
  }
  matches.sort((a, b) => b.similarity - a.similarity);
  return matches.slice(0, 3);
}

// In-process cache of ticket-body embeddings. Lazily populated on first triage
// of each ticket and reused thereafter. Avoids re-embedding the same ticket
// every time another one runs.
const ticketEmbeddingCache: Map<string, number[]> = (globalThis as unknown as {
  __ticketEmbCache?: Map<string, number[]>;
}).__ticketEmbCache ?? new Map();
(globalThis as unknown as { __ticketEmbCache?: Map<string, number[]> }).__ticketEmbCache =
  ticketEmbeddingCache;

// ---------------------------------------------------------------------------
// Confidence — derived from the top retrieved hit. Bands are conservative.
// ---------------------------------------------------------------------------

function bandFor(score: number): ConfidenceBand {
  if (score >= CONFIDENCE_HIGH) return 'high';
  if (score >= CONFIDENCE_LOW) return 'medium';
  return 'low';
}

// ---------------------------------------------------------------------------
// Customer name extraction — best-effort, no dependency on real CRM data.
// Falls back to "there" if we can't infer anything human-friendly.
// ---------------------------------------------------------------------------

function customerNameFrom(email: string): string {
  const local = email.split('@')[0] ?? '';
  const first = local.split(/[.+_-]/)[0];
  if (!first) return 'there';
  return first.charAt(0).toUpperCase() + first.slice(1);
}

// ---------------------------------------------------------------------------
// Pipeline orchestration.
// ---------------------------------------------------------------------------

export async function runTriage(ticketId: string): Promise<TriageResult> {
  const started = Date.now();

  await Promise.all([ticketStore.ensureSeeded(), docStore.ensureSeeded()]);

  const ticket = ticketStore.get(ticketId);
  if (!ticket) throw new Error(`Ticket not found: ${ticketId}`);

  // If the previous draft was rejected by a human, capture it so we can ask
  // the model for a meaningfully different reply this time.
  const previousRejectedDraft =
    ticket.decision === 'rejected' && ticket.triage?.draft
      ? ticket.triage.draft
      : null;

  // Step 1 — optional summary for long threads. We pass the summary into
  // classification but keep the full body for the draft (so the reply still
  // has context for the actual quoted content).
  let summary: string | null = null;
  const bodyForClassify = ticket.body;
  if (ticket.body.length > LONG_THREAD_CHAR_THRESHOLD) {
    summary = await summarizeThread(ticket.body);
  }

  // Step 2 — classify (priority/category/sentiment + reasoning).
  const classification = await classifyTicket({
    subject: ticket.subject,
    body: summary ?? bodyForClassify,
  });

  // Step 3 — retrieve. Embed once; reuse the vector for similar-ticket lookup.
  const queryEmbedding = await embedText(
    `${ticket.subject}\n\n${summary ?? ticket.body}`,
  );
  ticketEmbeddingCache.set(ticket.id, queryEmbedding);

  const hits = docStore.search(queryEmbedding, RETRIEVE_TOP_K);
  const sources: RetrievedSource[] = hits.map((h) => ({
    documentName: h.record.documentName,
    chunkIndex: h.record.chunkIndex,
    similarity: h.similarity,
    snippet: h.record.content,
  }));

  const topScore = sources[0]?.similarity ?? 0;
  const confidence = topScore;
  const confidenceBand = bandFor(topScore);
  const escalated = topScore < MIN_RETRIEVAL_SIMILARITY;
  // Low confidence OR escalated OR very-low-info body all get gated to review.
  const needsHumanReview =
    confidenceBand === 'low' || escalated || ticket.body.trim().length < 30;

  // Step 4 — draft. If the docs don't cover it, generate an honest escalation
  // message rather than inventing an answer. If a previous draft was rejected,
  // pass it in as negative feedback so the new draft takes a different angle.
  const draft = await draftReply({
    subject: ticket.subject,
    body: ticket.body,
    customerName: customerNameFrom(ticket.from),
    passages: escalated ? [] : sources.slice(0, 3),
    escalate: escalated,
    previousRejectedDraft,
  });

  // Step 5 — route + tags.
  const route = deriveRoute(classification.category, sources);

  // Step 6 — similar tickets in the queue.
  const allTickets = ticketStore.list();
  // Ensure other tickets that have been triaged also have their embedding
  // cached — for any that have a saved triage but no cached embedding, embed
  // them lazily so similar-search has something to compare against.
  for (const t of allTickets) {
    if (t.id === ticket.id) continue;
    if (ticketEmbeddingCache.has(t.id)) continue;
    if (!t.triage) continue;
    ticketEmbeddingCache.set(
      t.id,
      await embedText(`${t.subject}\n\n${t.body}`),
    );
  }
  const similar = findSimilar(
    ticket.id,
    queryEmbedding,
    allTickets,
    ticketEmbeddingCache,
  );

  const result: TriageResult = {
    ticketId: ticket.id,
    summary,
    classification,
    sources,
    draft,
    route,
    similar,
    confidence,
    confidenceBand,
    needsHumanReview,
    escalated,
    ranAt: new Date().toISOString(),
    durationMs: Date.now() - started,
  };

  ticketStore.setTriage(ticket.id, result);

  // Re-rolling after rejection means we have a fresh draft for the reviewer
  // to act on — flip the ticket back to pending so the Approve/Edit/Reject
  // controls reappear in the UI.
  if (previousRejectedDraft) {
    ticketStore.setDecision(ticket.id, 'pending', null);
  }

  return result;
}
