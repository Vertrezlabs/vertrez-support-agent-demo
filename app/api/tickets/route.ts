import { NextResponse } from 'next/server';
import { ticketStore } from '@/lib/ticketStore';

export const runtime = 'nodejs';

export async function GET() {
  await ticketStore.ensureSeeded();
  return NextResponse.json({ tickets: ticketStore.list() });
}
