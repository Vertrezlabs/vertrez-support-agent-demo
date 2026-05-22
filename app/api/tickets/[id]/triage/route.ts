import { NextResponse } from 'next/server';
import { runTriage } from '@/lib/triage';
import { ticketStore } from '@/lib/ticketStore';

export const runtime = 'nodejs';
export const maxDuration = 60;

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_req: Request, ctx: RouteContext) {
  const { id } = await ctx.params;
  try {
    await runTriage(id);
    // Return the full ticket: runTriage may also reset the decision back to
    // "pending" on a re-roll after rejection, and the UI needs to see that.
    const ticket = ticketStore.get(id);
    return NextResponse.json({ ticket });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    const status = message.startsWith('Ticket not found') ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
