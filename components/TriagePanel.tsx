'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Clock,
  FileText,
  Layers,
  Loader2,
  Sparkles,
  Tag,
  Users,
  X,
} from 'lucide-react';
import type { DecisionStatus, Ticket, TriageResult } from '@/types';
import { SLA_HOURS } from '@/lib/config';
import {
  CategoryBadge,
  ConfidenceBadge,
  PriorityBadge,
  SentimentBadge,
  StatusBadge,
} from './Badges';

interface TriagePanelProps {
  ticket: Ticket;
  triage: TriageResult;
  onDecision: (decision: DecisionStatus, finalReply: string | null) => Promise<void>;
}

export function TriagePanel({ ticket, triage, onDecision }: TriagePanelProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(triage.draft);
  const [submitting, setSubmitting] = useState<DecisionStatus | null>(null);

  // Reset draft to the model's output when the underlying triage changes
  // (e.g. user re-runs triage on the same ticket).
  if (!editing && draft !== triage.draft && ticket.decision === 'pending') {
    // Only auto-sync if the user hasn't started editing yet.
    setDraft(triage.draft);
  }

  async function submit(decision: DecisionStatus) {
    setSubmitting(decision);
    try {
      const reply =
        decision === 'rejected'
          ? null
          : decision === 'edited'
            ? draft
            : triage.draft;
      await onDecision(decision, reply);
      if (decision === 'edited') setEditing(false);
    } finally {
      setSubmitting(null);
    }
  }

  const isResolved = ticket.decision !== 'pending';

  return (
    <div className="animate-fade-in flex flex-col gap-4">
      {/* Classification + meta */}
      <section className="card flex flex-col gap-3 p-4">
        <SectionHeader
          icon={<Sparkles className="h-3.5 w-3.5" />}
          label="Classification"
          meta={`${(triage.durationMs / 1000).toFixed(1)}s · ran ${relativeTime(triage.ranAt)}`}
        />
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge value={triage.classification.category} />
          <PriorityBadge value={triage.classification.priority} />
          <SentimentBadge value={triage.classification.sentiment} />
          <ConfidenceBadge band={triage.confidenceBand} score={triage.confidence} />
          <SLABadge priority={triage.classification.priority} receivedAt={ticket.receivedAt} />
        </div>
        <p className="text-xs text-secondary">
          <span className="text-muted">Reasoning:</span> {triage.classification.reasoning}
        </p>
        {triage.summary && (
          <div className="rounded-[10px] border border-subtle bg-base/60 p-3 text-xs text-secondary">
            <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted">
              <Layers className="h-3 w-3" />
              <span>Auto-summary (long thread)</span>
            </div>
            <p className="leading-relaxed">{triage.summary}</p>
          </div>
        )}
      </section>

      {/* Needs human review banner */}
      {triage.needsHumanReview && (
        <div className="flex items-start gap-2 rounded-[10px] border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium text-amber-100">Flagged for human review</p>
            <p className="text-amber-200/80">
              {triage.escalated
                ? 'The docs do not cover this question — the agent will not auto-resolve.'
                : 'Low confidence in the suggested reply. A teammate should approve, edit, or reject before sending.'}
            </p>
          </div>
        </div>
      )}

      {/* Sources */}
      <SourcesSection triage={triage} />

      {/* Suggested route + tags */}
      <section className="card flex flex-col gap-3 p-4">
        <SectionHeader
          icon={<Users className="h-3.5 w-3.5" />}
          label="Suggested route"
        />
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Assign to</span>
          <span className="chip chip-blue">{triage.route.team}</span>
          {triage.route.tags.length > 0 && (
            <>
              <span className="text-muted">·</span>
              <span className="flex items-center gap-1 text-muted">
                <Tag className="h-3 w-3" /> tags
              </span>
              {triage.route.tags.map((t) => (
                <span key={t} className="chip">
                  {t}
                </span>
              ))}
            </>
          )}
        </div>
      </section>

      {/* Similar tickets */}
      {triage.similar.length > 0 && (
        <section className="card flex flex-col gap-2 p-4">
          <SectionHeader
            icon={<Layers className="h-3.5 w-3.5" />}
            label="Similar tickets in the queue"
            meta={`${triage.similar.length} found`}
          />
          <ul className="flex flex-col gap-1.5">
            {triage.similar.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-2 rounded-[8px] bg-elevated px-3 py-2 text-xs"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="shrink-0 text-muted">{s.id}</span>
                  <span className="truncate text-primary">{s.subject}</span>
                </div>
                <span className="shrink-0 text-muted">
                  {(s.similarity * 100).toFixed(0)}% match
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Draft reply + human-in-the-loop controls */}
      <section className="card flex flex-col gap-3 p-4">
        <SectionHeader
          icon={<FileText className="h-3.5 w-3.5" />}
          label={editing ? 'Editing draft reply' : 'Draft reply'}
          meta={isResolved ? <StatusBadge status={ticket.decision} /> : undefined}
        />
        {editing ? (
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={Math.max(8, draft.split('\n').length + 1)}
            className="w-full resize-none rounded-[10px] border border-subtle bg-base p-3 text-sm text-primary focus:outline-none focus:ring-1 focus:ring-accent"
          />
        ) : (
          <pre className="whitespace-pre-wrap rounded-[10px] border border-subtle bg-base/60 p-3 font-sans text-sm leading-relaxed text-primary">
            {isResolved && ticket.finalReply ? ticket.finalReply : triage.draft}
          </pre>
        )}
        {!isResolved && (
          <div className="flex flex-wrap items-center gap-2">
            {editing ? (
              <>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={submitting !== null}
                  onClick={() => void submit('edited')}
                >
                  {submitting === 'edited' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  Save & approve
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setEditing(false);
                    setDraft(triage.draft);
                  }}
                  disabled={submitting !== null}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-success"
                  disabled={submitting !== null}
                  onClick={() => void submit('approved')}
                >
                  {submitting === 'approved' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  Approve
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={submitting !== null}
                  onClick={() => setEditing(true)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  disabled={submitting !== null}
                  onClick={() => void submit('rejected')}
                >
                  {submitting === 'rejected' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <X className="h-3.5 w-3.5" />
                  )}
                  Reject
                </button>
                <span className="ml-auto text-[11px] text-muted">
                  Nothing is sent — Approve only marks the draft as ready in this demo.
                </span>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function SectionHeader({
  icon,
  label,
  meta,
}: {
  icon: React.ReactNode;
  label: string;
  meta?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted">
        {icon}
        <span>{label}</span>
      </div>
      {meta && <div className="text-[11px] text-muted">{meta}</div>}
    </div>
  );
}

function SourcesSection({ triage }: { triage: TriageResult }) {
  const [open, setOpen] = useState(false);
  const sources = triage.sources;
  return (
    <section className="card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted">
          <FileText className="h-3.5 w-3.5" />
          <span>Retrieved sources</span>
          <span className="text-secondary">({sources.length})</span>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-muted transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <ul className="flex flex-col gap-2 border-t border-subtle px-4 py-3">
          {sources.length === 0 ? (
            <li className="text-xs text-muted">No documentation matches.</li>
          ) : (
            sources.map((s) => (
              <li
                key={`${s.documentName}-${s.chunkIndex}`}
                className="rounded-[8px] bg-elevated p-3 text-xs"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-primary">
                    {s.documentName}
                  </span>
                  <span className="shrink-0 text-[10px] text-muted">
                    {(s.similarity * 100).toFixed(0)}% match
                  </span>
                </div>
                <p className="line-clamp-4 leading-snug text-secondary">
                  {s.snippet}
                </p>
              </li>
            ))
          )}
        </ul>
      )}
    </section>
  );
}

function SLABadge({
  priority,
  receivedAt,
}: {
  priority: keyof typeof SLA_HOURS;
  receivedAt: string;
}) {
  const slaHours = SLA_HOURS[priority];
  if (!slaHours) return null;
  const deadlineMs = new Date(receivedAt).getTime() + slaHours * 3600_000;
  const remainingMs = deadlineMs - Date.now();
  const overdue = remainingMs < 0;
  const tight = !overdue && remainingMs < slaHours * 3600_000 * 0.25;

  const color = overdue ? 'chip-red' : tight ? 'chip-amber' : 'chip-zinc';
  const label = overdue
    ? `SLA breached · ${formatDuration(-remainingMs)} over`
    : `SLA ${formatDuration(remainingMs)} left`;
  return (
    <span className={`chip ${color}`} title={`${slaHours}h SLA window for ${priority}`}>
      <Clock className="h-3 w-3" />
      {label}
    </span>
  );
}

function formatDuration(ms: number): string {
  const totalMin = Math.round(ms / 60000);
  if (totalMin < 60) return `${totalMin}m`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h < 24) return m === 0 ? `${h}h` : `${h}h ${m}m`;
  const d = Math.floor(h / 24);
  return `${d}d ${h % 24}h`;
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.round(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.round(m / 60)}h ago`;
}
