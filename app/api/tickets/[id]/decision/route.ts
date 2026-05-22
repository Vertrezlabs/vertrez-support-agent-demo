import { NextResponse } from 'next/server';
import { ticketStore } from '@/lib/ticketStore';
import type { DecisionStatus } from '@/types';

export const runtime = 'nodejs';

interface RouteContext {
  params: Promise<{ id: string }>;
}

const ALLOWED: DecisionStatus[] = ['pending', 'approved', 'edited', 'rejected'];

export async function POST(req: Request, ctx: RouteContext) {
  const { id } = await ctx.params;
  await ticketStore.ensureSeeded();

  const body = (await req.json().catch(() => ({}))) as {
    decision?: DecisionStatus;
    finalReply?: string;
  };
  if (!body.decision || !ALLOWED.includes(body.decision)) {
    return NextResponse.json(
      { error: 'decision must be one of: ' + ALLOWED.join(', ') },
      { status: 400 },
    );
  }

  const finalReply =
    body.decision === 'rejected' ? null : body.finalReply ?? null;
  const ticket = ticketStore.setDecision(id, body.decision, finalReply);
  if (!ticket) {
    return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
  }
  return NextResponse.json({ ticket });
}
