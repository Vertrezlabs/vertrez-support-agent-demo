'use client';

import { Loader2, Mail, Play, Repeat, User } from 'lucide-react';
import type { DecisionStatus, Ticket, TriageResult } from '@/types';
import { TriagePanel } from './TriagePanel';

interface TicketDetailProps {
  ticket: Ticket | null;
  running: boolean;
  error: string | null;
  onRunTriage: () => void;
  onDecision: (decision: DecisionStatus, finalReply: string | null) => Promise<void>;
}

export function TicketDetail({
  ticket,
  running,
  error,
  onRunTriage,
  onDecision,
}: TicketDetailProps) {
  if (!ticket) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted">
        Select a ticket from the inbox to begin.
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-subtle px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-muted">
              <Mail className="h-3 w-3" />
              <span>{ticket.id}</span>
              <span>·</span>
              <span>{new Date(ticket.receivedAt).toLocaleString()}</span>
            </div>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-primary">
              {ticket.subject}
            </h2>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-secondary">
              <User className="h-3 w-3" />
              <span>{ticket.from}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onRunTriage}
            disabled={running}
            className="btn-primary shrink-0"
          >
            {running ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Triaging…
              </>
            ) : ticket.triage ? (
              <>
                <Repeat className="h-3.5 w-3.5" />
                Re-run triage
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Run triage
              </>
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="mx-auto flex max-w-3xl flex-col gap-5">
          <section className="card p-4">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted">
              <Mail className="h-3.5 w-3.5" />
              <span>Customer message</span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-secondary">
              {ticket.body}
            </p>
          </section>

          {error && (
            <div className="rounded-[10px] border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-red-300">
              {error}
            </div>
          )}

          {running && !ticket.triage && <PipelineSkeleton />}

          {ticket.triage && (
            <TriagePanel
              ticket={ticket}
              triage={ticket.triage}
              onDecision={onDecision}
            />
          )}

          {!ticket.triage && !running && !error && (
            <div className="rounded-[10px] border border-dashed border-subtle px-4 py-8 text-center text-sm text-muted">
              Click <span className="text-primary">Run triage</span> to classify,
              retrieve, draft, route and flag this ticket.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PipelineSkeleton() {
  const steps = [
    'Classifying ticket…',
    'Retrieving relevant docs…',
    'Drafting reply…',
    'Routing & flagging…',
  ];
  return (
    <div className="animate-fade-in flex flex-col gap-2 rounded-[12px] border border-subtle bg-surface p-4">
      <div className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
        <span>Pipeline running</span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {steps.map((s, i) => (
          <li
            key={s}
            className="animate-slide-in flex items-center gap-2 text-xs text-secondary"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <span className="dot animate-pulse-soft" />
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

