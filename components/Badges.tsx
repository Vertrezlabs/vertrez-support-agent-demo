import type {
  ConfidenceBand,
  TicketCategory,
  TicketPriority,
  TicketSentiment,
} from '@/types';

const CATEGORY_COLOR: Record<TicketCategory, string> = {
  Billing: 'chip-blue',
  Technical: 'chip-purple',
  Bug: 'chip-red',
  'Feature request': 'chip-green',
  Account: 'chip-amber',
  Other: 'chip-zinc',
};

const PRIORITY_COLOR: Record<TicketPriority, string> = {
  Urgent: 'chip-red',
  High: 'chip-amber',
  Medium: 'chip-blue',
  Low: 'chip-zinc',
};

const SENTIMENT_COLOR: Record<TicketSentiment, string> = {
  Positive: 'chip-green',
  Neutral: 'chip-zinc',
  Frustrated: 'chip-red',
};

const CONFIDENCE_COLOR: Record<ConfidenceBand, string> = {
  high: 'chip-green',
  medium: 'chip-amber',
  low: 'chip-red',
};

const CONFIDENCE_LABEL: Record<ConfidenceBand, string> = {
  high: 'High confidence',
  medium: 'Medium confidence',
  low: 'Low confidence',
};

interface BadgeProps {
  label: string;
  color: string;
  title?: string;
}

function Badge({ label, color, title }: BadgeProps) {
  return (
    <span className={`chip ${color}`} title={title}>
      {label}
    </span>
  );
}

export function CategoryBadge({ value }: { value: TicketCategory }) {
  return <Badge label={value} color={CATEGORY_COLOR[value]} />;
}

export function PriorityBadge({ value }: { value: TicketPriority }) {
  return <Badge label={value} color={PRIORITY_COLOR[value]} />;
}

export function SentimentBadge({ value }: { value: TicketSentiment }) {
  return <Badge label={value} color={SENTIMENT_COLOR[value]} />;
}

export function ConfidenceBadge({
  band,
  score,
}: {
  band: ConfidenceBand;
  score: number;
}) {
  return (
    <Badge
      label={`${CONFIDENCE_LABEL[band]} · ${(score * 100).toFixed(0)}%`}
      color={CONFIDENCE_COLOR[band]}
      title={`Top retrieval similarity: ${(score * 100).toFixed(1)}%`}
    />
  );
}

export function StatusBadge({
  status,
}: {
  status: 'pending' | 'approved' | 'edited' | 'rejected';
}) {
  const map = {
    pending: { label: 'Pending review', color: 'chip-zinc' },
    approved: { label: 'Approved', color: 'chip-green' },
    edited: { label: 'Edited & approved', color: 'chip-green' },
    rejected: { label: 'Rejected', color: 'chip-red' },
  } as const;
  const entry = map[status];
  return <Badge label={entry.label} color={entry.color} />;
}
