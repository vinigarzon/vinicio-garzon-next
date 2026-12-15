import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/book/auth';
import { addBlackout, deleteBlackout, getBlackouts } from '@/lib/book/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(req: NextRequest) {
  if (!isAdmin()) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    let start = String(body.start_date ?? '');
    let end = String(body.end_date || start);
    if (!DATE_RE.test(start) || !DATE_RE.test(end)) {
      return NextResponse.json({ error: 'invalid' }, { status: 400 });
    }
    // Rango al revés: lo normalizamos en vez de rechazarlo.
    if (end < start) [start, end] = [end, start];
    // Días de la semana opcionales (0 = domingo … 6 = sábado), sin duplicados.
    const weekdays: number[] = Array.isArray(body.weekdays)
      ? Array.from(new Set((body.weekdays as unknown[]).map((v) => Number(v))))
          .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
          .sort((a, b) => a - b)
      : [];
    // Marcar los 7 días equivale a no filtrar: lo guardamos como bloqueo normal.
    await addBlackout(
      start,
      end,
      String(body.reason ?? '').slice(0, 200) || null,
      weekdays.length > 0 && weekdays.length < 7 ? weekdays : null
    );
    return NextResponse.json({ ok: true, blackouts: await getBlackouts() });
  } catch (e) {
    console.error('[book] blackouts POST', e);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdmin()) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  try {
    await deleteBlackout(id);
    return NextResponse.json({ ok: true, blackouts: await getBlackouts() });
  } catch (e) {
    console.error('[book] blackouts DELETE', e);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
