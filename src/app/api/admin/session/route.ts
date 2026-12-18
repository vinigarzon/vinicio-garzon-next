import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_MAX_AGE_SECONDS,
  ADMIN_SESSION_COOKIE,
  adminConfigured,
  adminCookieOptions,
  adminPasswordMatches,
  createAdminSession,
  isBlogAdmin,
} from '@/lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(req: NextRequest) {
  return NextResponse.json({ authenticated: isBlogAdmin(req), configured: adminConfigured() });
}

export async function POST(req: NextRequest) {
  if (!adminConfigured()) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }

  if (!adminPasswordMatches(String(body?.password ?? ''))) {
    // Pequeño retardo para que probar contraseñas a ciegas sea aburrido.
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: 'bad_password' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, createAdminSession(), adminCookieOptions(ADMIN_MAX_AGE_SECONDS));
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, '', adminCookieOptions(0));
  return res;
}
