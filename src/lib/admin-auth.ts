// Sesión del admin del blog (/admin): cookie httpOnly firmada con HMAC.
// La contraseña (ADMIN_SECRET_KEY) vive solo en el servidor y nunca llega al
// navegador. Mismo patrón que src/lib/book/auth.ts.
// La firma usa la propia ADMIN_SECRET_KEY: si se cambia la contraseña, todas
// las sesiones abiertas quedan invalidadas.

import crypto from 'crypto';
import type { NextRequest } from 'next/server';

export const ADMIN_SESSION_COOKIE = 'vg_admin_session';
export const ADMIN_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 horas

function secret(): string {
  return process.env.ADMIN_SECRET_KEY || '';
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', `vg-admin-session:${secret()}`).update(payload).digest('base64url');
}

export function adminConfigured(): boolean {
  return secret().length > 0;
}

export function createAdminSession(): string {
  const payload = JSON.stringify({ exp: Date.now() + ADMIN_MAX_AGE_SECONDS * 1000 });
  const encoded = Buffer.from(payload).toString('base64url');
  return `${encoded}.${sign(encoded)}`;
}

export function verifyAdminSession(value: string | undefined): boolean {
  if (!value || !adminConfigured()) return false;
  const [encoded, signature] = value.split('.');
  if (!encoded || !signature) return false;

  const a = Buffer.from(signature);
  const b = Buffer.from(sign(encoded));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const { exp } = JSON.parse(Buffer.from(encoded, 'base64url').toString());
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
}

/** Comparación de contraseña en tiempo constante. */
export function adminPasswordMatches(input: string): boolean {
  if (!adminConfigured() || typeof input !== 'string') return false;
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(secret()).digest();
  return crypto.timingSafeEqual(a, b);
}

/** ¿La petición viene de un admin del blog con sesión válida? */
export function isBlogAdmin(req: NextRequest): boolean {
  return verifyAdminSession(req.cookies.get(ADMIN_SESSION_COOKIE)?.value);
}

export function adminCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
    maxAge,
  };
}
