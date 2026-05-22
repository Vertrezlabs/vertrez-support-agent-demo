import fs from 'node:fs/promises';
import path from 'node:path';
import { SEED_TICKETS_PATH } from './config';
import type { DecisionStatus, Ticket, TriageResult } from '@/types';

interface SeedTicket {
  id: string;
  subject: string;
  body: string;
  from: string;
  receivedAt: string;
}

class TicketStore {
  private tickets: Map<string, Ticket> = new Map();
  private seeded = false;
  private loadingPromise: Promise<void> | null = null;

  async ensureSeeded(): Promise<void> {
    if (this.seeded) return;
    if (!this.loadingPromise) {
      this.loadingPromise = this.loadSeed();
    }
    await this.loadingPromise;
  }

  private async loadSeed(): Promise<void> {
    const file = path.join(process.cwd(), SEED_TICKETS_PATH);
    try {
      const buf = await fs.readFile(file, 'utf-8');
      const parsed = JSON.parse(buf) as SeedTicket[];
      for (const t of parsed) {
        this.tickets.set(t.id, {
          ...t,
          triage: null,
          decision: 'pending',
          finalReply: null,
        });
      }
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== 'ENOENT') throw err;
    }
    this.seeded = true;
  }

  list(): Ticket[] {
    return Array.from(this.tickets.values()).sort(
      (a, b) =>
        new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime(),
    );
  }

  get(id: string): Ticket | undefined {
    return this.tickets.get(id);
  }

  setTriage(id: string, triage: TriageResult): Ticket | undefined {
    const t = this.tickets.get(id);
    if (!t) return undefined;
    t.triage = triage;
    return t;
  }

  setDecision(
    id: string,
    decision: DecisionStatus,
    finalReply: string | null,
  ): Ticket | undefined {
    const t = this.tickets.get(id);
    if (!t) return undefined;
    t.decision = decision;
    t.finalReply = finalReply;
    return t;
  }
}

const globalForStore = globalThis as unknown as { __ticketStore?: TicketStore };
export const ticketStore: TicketStore =
  globalForStore.__ticketStore ??
  (globalForStore.__ticketStore = new TicketStore());
