'use client';

import { AlertTriangle, CheckCircle2, Circle, Mail } from 'lucide-react';
import type { Ticket } from '@/types';
import { CategoryBadge, PriorityBadge } from './Badges';

interface InboxProps {
  tickets: Ticket[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function Inbox({ tickets, selectedId, onSelect }: InboxProps) {
  return (
    <ul className="flex flex-col">
      {tickets.map((t) => {
        const isSelected = t.id === selectedId;
        return (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => onSelect(t.id)}
              className={`group flex w-full flex-col gap-1.5 border-l-2 px-4 py-3 text-left transition-colors ${
                isSelected
                  ? 'border-l-accent bg-elevated/80'
                  : 'border-l-transparent hover:bg-elevated/50'
              }`}
            >
              <div className="flex items-center gap-2">
                <StatusDot ticket={t} />
                <span className="truncate text-[11px] font-medium uppercase tracking-wide text-muted">
                  {t.id}
                </span>
                <span className="ml-auto shrink-0 text-[10px] text-muted">
                  {relativeTime(t.receivedAt)}
                </span>
              </div>
              <div className="truncate text-sm font-medium text-primary">
                {t.subject}
              </div>
              <div className="truncate text-xs text-muted">{t.from}</div>
              {t.triage && (
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  <PriorityBadge value={t.triage.classification.priority} />
                  <CategoryBadge value={t.triage.classification.category} />
                </div>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function StatusDot({ ticket }: { ticket: Ticket }) {
  if (ticket.decision === 'approved' || ticket.decision === 'edited') {
    return <CheckCircle2 className="h-3.5 w-3.5 text-green-400" />;
  }
  if (ticket.decision === 'rejected') {
    return <Circle className="h-3.5 w-3.5 text-zinc-500" />;
  }
  if (ticket.triage?.needsHumanReview) {
    return <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />;
  }
  if (ticket.triage) {
    return <Circle className="h-3.5 w-3.5 fill-accent text-accent" />;
  }
  return <Mail className="h-3.5 w-3.5 text-muted" />;
}

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diffMin = Math.round((now - then) / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `${diffH}h`;
  const diffD = Math.round(diffH / 24);
  return `${diffD}d`;
}
