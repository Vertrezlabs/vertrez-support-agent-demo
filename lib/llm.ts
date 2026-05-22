import { GoogleGenAI, Type } from '@google/genai';
import { GEMINI_MODEL } from './config';
import type {
  Classification,
  RetrievedSource,
  TicketCategory,
  TicketPriority,
  TicketSentiment,
} from '@/types';

// Provider-agnostic LLM module. Swap this single file to switch providers
// (e.g. Anthropic Claude for production). The rest of the app calls these
// typed functions; it never touches the SDK directly.

let clientPromise: Promise<GoogleGenAI> | null = null;

function getClient(): Promise<GoogleGenAI> {
  if (!clientPromise) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Promise.reject(
        new Error(
          'GEMINI_API_KEY is not set. Add it to .env.local (free key from https://aistudio.google.com).',
        ),
      );
    }
    clientPromise = Promise.resolve(new GoogleGenAI({ apiKey }));
  }
  return clientPromise;
}

// ---------------------------------------------------------------------------
// Classification — strict JSON output via responseSchema. Low temperature so
// the same ticket classifies the same way every time.
// ---------------------------------------------------------------------------

const CATEGORIES: TicketCategory[] = [
  'Billing',
  'Technical',
  'Bug',
  'Feature request',
  'Account',
  'Other',
];
const PRIORITIES: TicketPriority[] = ['Low', 'Medium', 'High', 'Urgent'];
const SENTIMENTS: TicketSentiment[] = ['Positive', 'Neutral', 'Frustrated'];

const CLASSIFY_SYSTEM = `You are a support-ticket classifier. Read the ticket and return JSON only.
Pick the single best category, priority, and sentiment.
Priority guide:
- Urgent: production down, data loss, security, or angry paying customer at risk of churn.
- High: blocking issue for one user, or billing problem affecting their account.
- Medium: non-blocking technical issue, feature questions, account changes.
- Low: nice-to-have, vague feedback, generic questions.
Sentiment is about the writer's tone, not the topic.
Reasoning is one short sentence (max 20 words) — no fluff.`;

export async function classifyTicket(input: {
  subject: string;
  body: string;
}): Promise<Classification> {
  const client = await getClient();
  const prompt = `Subject: ${input.subject}\n\nBody:\n${input.body}`;

  const result = await client.models.generateContent({
    model: GEMINI_MODEL,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      systemInstruction: CLASSIFY_SYSTEM,
      temperature: 0.1,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING, enum: CATEGORIES },
          priority: { type: Type.STRING, enum: PRIORITIES },
          sentiment: { type: Type.STRING, enum: SENTIMENTS },
          reasoning: { type: Type.STRING },
        },
        required: ['category', 'priority', 'sentiment', 'reasoning'],
      },
    },
  });

  const text = result.text?.trim();
  if (!text) throw new Error('Empty classification response');

  const parsed = JSON.parse(text) as Classification;
  // Defensive: clamp to the allowed enum sets in case the model freelances.
  if (!CATEGORIES.includes(parsed.category)) parsed.category = 'Other';
  if (!PRIORITIES.includes(parsed.priority)) parsed.priority = 'Medium';
  if (!SENTIMENTS.includes(parsed.sentiment)) parsed.sentiment = 'Neutral';
  return parsed;
}

// ---------------------------------------------------------------------------
// Reply drafting — grounded ONLY in the retrieved passages. If retrieval is
// thin, the draft must say so and recommend escalation.
// ---------------------------------------------------------------------------

const DRAFT_SYSTEM = `You are a support agent drafting a reply.
Rules:
- Use ONLY the provided documentation passages. Do not invent product behaviour.
- If the passages don't cover the customer's question, say so plainly and recommend escalating to a human agent. Do not guess.
- Be warm, direct, and concise (3-6 short sentences).
- Address the customer in second person ("you"). Sign off as "Lumora Support".
- Do not include inline citation markers like [1] — sources are shown separately in the UI.
- If the customer is frustrated, acknowledge it briefly before answering.`;

export async function draftReply(input: {
  subject: string;
  body: string;
  customerName: string;
  passages: RetrievedSource[];
  escalate: boolean;
  previousRejectedDraft?: string | null;
}): Promise<string> {
  const client = await getClient();

  // Re-roll context: when a previous draft was rejected by a human reviewer,
  // include it as negative feedback so the model takes a different angle.
  // Bumping temperature on the re-roll widens the search.
  const isRerollAfterRejection = Boolean(input.previousRejectedDraft);
  const rejectionBlock = isRerollAfterRejection
    ? `\n\nA previous draft of this reply was REJECTED by a human reviewer. Take a meaningfully different angle, tone, or structure. Do not paraphrase the rejected version.\n--- rejected draft ---\n${input.previousRejectedDraft}\n--- end rejected draft ---`
    : '';
  const temperature = isRerollAfterRejection ? 0.85 : 0.4;

  if (input.escalate || input.passages.length === 0) {
    // Still ask the model to write the message, but with an explicit escalation
    // instruction so the tone stays consistent with the rest of the queue.
    const prompt = `The customer's question is NOT covered by our documentation.
Write a brief, honest reply that:
1. Acknowledges their message (and any frustration).
2. Says we don't have a documented answer and are escalating to a teammate.
3. Sets the expectation that a human will follow up.

Customer name: ${input.customerName}
Subject: ${input.subject}
Body:\n${input.body}${rejectionBlock}`;
    const result = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: DRAFT_SYSTEM,
        temperature: isRerollAfterRejection ? 0.8 : 0.3,
      },
    });
    return (result.text ?? '').trim();
  }

  const contextBlock = input.passages
    .map(
      (p, i) =>
        `[Passage ${i + 1} — ${p.documentName}]\n${p.snippet}`,
    )
    .join('\n\n');

  const prompt = `Customer name: ${input.customerName}
Subject: ${input.subject}
Body:
${input.body}

Relevant documentation passages:
${contextBlock}${rejectionBlock}

Draft the reply now.`;

  const result = await client.models.generateContent({
    model: GEMINI_MODEL,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: { systemInstruction: DRAFT_SYSTEM, temperature },
  });

  const text = (result.text ?? '').trim();
  if (!text) throw new Error('Empty draft response');
  return text;
}

// ---------------------------------------------------------------------------
// Thread summarisation — used only for long ticket bodies, to give the rest
// of the pipeline a clean signal to work with.
// ---------------------------------------------------------------------------

const SUMMARY_SYSTEM = `You compress long support messages into a tight summary.
- 2-3 sentences, plain prose.
- Lead with what the customer wants. Then what's blocking them. Then any reproduction details or error messages.
- Preserve exact error codes, URLs, and account identifiers verbatim.
- No greetings, no sign-offs, no editorial.`;

export async function summarizeThread(body: string): Promise<string> {
  const client = await getClient();
  const result = await client.models.generateContent({
    model: GEMINI_MODEL,
    contents: [{ role: 'user', parts: [{ text: body }] }],
    config: { systemInstruction: SUMMARY_SYSTEM, temperature: 0.2 },
  });
  return (result.text ?? '').trim();
}
