import { AlertTriangle, CheckCircle2, Inbox as InboxIcon, Sparkles } from 'lucide-react';
import type { Ticket, TicketPriority } from '@/types';

interface SummaryStripProps {
  tickets: Ticket[];
}

const PRIORITY_ORDER: TicketPriority[] = ['Urgent', 'High', 'Medium', 'Low'];

export function SummaryStrip({ tickets }: SummaryStripProps) {
  const total = tickets.length;
  const triaged = tickets.filter((t) => t.triage).length;
  const needsReview = tickets.filter(
    (t) => t.triage?.needsHumanReview && t.decision === 'pending',
  ).length;
  const resolved = tickets.filter(
    (t) => t.decision === 'approved' || t.decision === 'edited',
  ).length;

  const byPriority = new Map<TicketPriority, number>();
  for (const t of tickets) {
    const p = t.triage?.classification.priority;
    if (!p) continue;
    byPriority.set(p, (byPriority.get(p) ?? 0) + 1);
  }

  return (
    <div className="border-b border-subtle bg-base/60">
      <div className="grid grid-cols-2 gap-px bg-subtle md:grid-cols-4">
        <Stat
          icon={<InboxIcon className="h-3.5 w-3.5" />}
          label="Inbox"
          value={`${triaged} / ${total} triaged`}
        />
        <Stat
          icon={<Sparkles className="h-3.5 w-3.5 text-accent" />}
          label="By priority"
          value={
            triaged === 0
              ? '—'
              : PRIORITY_ORDER.filter((p) => byPriority.has(p))
                  .map((p) => `${byPriority.get(p)} ${p}`)
                  .join(' · ')
          }
        />
        <Stat
          icon={<AlertTriangle className="h-3.5 w-3.5 text-amber-300" />}
          label="Needs human review"
          value={needsReview.toString()}
          emphasised={needsReview > 0}
        />
        <Stat
          icon={<CheckCircle2 className="h-3.5 w-3.5 text-green-300" />}
          label="Resolved"
          value={resolved.toString()}
        />
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  emphasised,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  emphasised?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 bg-base px-4 py-3">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted">
        {icon}
        <span>{label}</span>
      </div>
      <span
        className={`truncate text-sm font-medium ${
          emphasised ? 'text-amber-300' : 'text-primary'
        }`}
      >
        {value}
      </span>
    </div>
  );
}
