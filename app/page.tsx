'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { TopBar } from '@/components/TopBar';
import { SummaryStrip } from '@/components/SummaryStrip';
import { Inbox } from '@/components/Inbox';
import { TicketDetail } from '@/components/TicketDetail';
import type { DecisionStatus, Ticket } from '@/types';

export default function Page() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const res = await fetch('/api/tickets', { cache: 'no-store' });
      const data = (await res.json()) as { tickets: Ticket[] };
      setTickets(data.tickets ?? []);
      setSelectedId((prev) => prev ?? data.tickets[0]?.id ?? null);
    } catch {
      // Tickets endpoint failing means the dev server isn't seeded — surface
      // a soft empty state in the UI rather than throwing.
      setTickets([]);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const selectedTicket = useMemo(
    () => (selectedId ? tickets.find((t) => t.id === selectedId) ?? null : null),
    [tickets, selectedId],
  );

  const runTriage = useCallback(async () => {
    if (!selectedId) return;
    setRunning(true);
    setError(null);
    try {
      const res = await fetch(`/api/tickets/${selectedId}/triage`, {
        method: 'POST',
      });
      const data = (await res.json()) as { ticket?: Ticket; error?: string };
      if (!res.ok || !data.ticket) {
        throw new Error(data.error ?? `Triage failed (${res.status})`);
      }
      setTickets((prev) =>
        prev.map((t) => (t.id === selectedId ? (data.ticket as Ticket) : t)),
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setRunning(false);
    }
  }, [selectedId]);

  const decide = useCallback(
    async (decision: DecisionStatus, finalReply: string | null) => {
      if (!selectedId) return;
      const res = await fetch(`/api/tickets/${selectedId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, finalReply }),
      });
      const data = (await res.json()) as { ticket?: Ticket; error?: string };
      if (!res.ok || !data.ticket) {
        throw new Error(data.error ?? `Decision failed (${res.status})`);
      }
      setTickets((prev) =>
        prev.map((t) => (t.id === selectedId ? (data.ticket as Ticket) : t)),
      );
    },
    [selectedId],
  );

  return (
    <div className="flex h-screen flex-col">
      <TopBar />
      <SummaryStrip tickets={tickets} />
      <div className="flex flex-1 overflow-hidden">
        <aside className="flex w-80 shrink-0 flex-col border-r border-subtle bg-base">
          <div className="border-b border-subtle px-4 py-3">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted">
              Inbox
            </h2>
            <p className="text-[11px] text-muted">{tickets.length} tickets</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {tickets.length === 0 ? (
              <EmptyInbox />
            ) : (
              <Inbox
                tickets={tickets}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            )}
          </div>
        </aside>
        <main className="flex-1 overflow-hidden bg-base">
          <TicketDetail
            ticket={selectedTicket}
            running={running}
            error={error}
            onRunTriage={runTriage}
            onDecision={decide}
          />
        </main>
      </div>
    </div>
  );
}

function EmptyInbox() {
  return (
    <div className="px-4 py-8 text-xs text-muted">
      No tickets loaded. If you see this in dev, the seed file at{' '}
      <code className="text-secondary">data/seed-tickets.json</code> may not have
      loaded — restart the dev server.
    </div>
  );
}
