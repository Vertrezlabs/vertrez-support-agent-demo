export type TicketCategory =
  | 'Billing'
  | 'Technical'
  | 'Bug'
  | 'Feature request'
  | 'Account'
  | 'Other';

export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type TicketSentiment = 'Positive' | 'Neutral' | 'Frustrated';

export type AssigneeTeam =
  | 'Billing'
  | 'Engineering'
  | 'Success'
  | 'Product'
  | 'Triage';

export type DecisionStatus = 'pending' | 'approved' | 'edited' | 'rejected';

export interface Classification {
  category: TicketCategory;
  priority: TicketPriority;
  sentiment: TicketSentiment;
  reasoning: string;
}

export interface RetrievedSource {
  documentName: string;
  chunkIndex: number;
  similarity: number;
  snippet: string;
}

export interface SimilarTicket {
  id: string;
  subject: string;
  similarity: number;
  category: TicketCategory | null;
  status: DecisionStatus;
}

export interface RouteSuggestion {
  team: AssigneeTeam;
  tags: string[];
}

export type ConfidenceBand = 'high' | 'medium' | 'low';

export interface TriageResult {
  ticketId: string;
  summary: string | null;
  classification: Classification;
  sources: RetrievedSource[];
  draft: string;
  route: RouteSuggestion;
  similar: SimilarTicket[];
  confidence: number;
  confidenceBand: ConfidenceBand;
  needsHumanReview: boolean;
  escalated: boolean;
  ranAt: string;
  durationMs: number;
}

export interface Ticket {
  id: string;
  subject: string;
  body: string;
  from: string;
  receivedAt: string;
  triage: TriageResult | null;
  decision: DecisionStatus;
  finalReply: string | null;
}
