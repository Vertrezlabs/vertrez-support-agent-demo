// Centralised config. One change here swaps model / threshold / provider
// behaviour for the whole app.

export const EMBEDDING_MODEL = 'Xenova/all-MiniLM-L6-v2';
export const EMBEDDING_DIM = 384;

export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? 'gemini-2.5-flash';

// Chunking — keep paragraphs together; the help docs are short enough that
// a simple paragraph-level chunker is fine.
export const CHUNK_TARGET_CHARS = 1200;
export const CHUNK_OVERLAP_CHARS = 150;

// Retrieval
export const RETRIEVE_TOP_K = 4;

// A ticket whose top retrieval hit scores below this similarity is treated as
// "not covered by docs" — the agent must escalate rather than invent an answer.
export const MIN_RETRIEVAL_SIMILARITY = 0.35;

// Confidence band thresholds (top-hit cosine similarity).
// Above HIGH → confident draft. Below LOW → flagged "Needs human review".
export const CONFIDENCE_HIGH = 0.55;
export const CONFIDENCE_LOW = 0.4;

// Length above which we run an auto-summary before classification.
export const LONG_THREAD_CHAR_THRESHOLD = 1400;

// SLA response windows, in hours, per priority. Used for the SLA badge.
export const SLA_HOURS: Record<string, number> = {
  Urgent: 2,
  High: 8,
  Medium: 24,
  Low: 72,
};

// Guardrails — bounded surface for the demo.
export const MAX_TICKET_BODY_LENGTH = 8000;

export const SEED_EMBEDDINGS_PATH = 'data/seed-embeddings.json';
export const SEED_TICKETS_PATH = 'data/seed-tickets.json';
