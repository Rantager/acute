// src/pages/api/auth/session.ts
// Recibe los tokens de Supabase tras el login con Google, los VERIFICA en el servidor
// y los guarda en cookies HttpOnly. DELETE cierra la sesión.
export const prerender = false;

import type { APIRoute } from 'astro';
import { clearSessionCookies, setSessionCookies, verifyAdminToken } from '../../../lib/auth';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export const POST: APIRoute = async ({ request, cookies }) => {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Solicitud inválida.' }, 400);
  }

  const accessToken = typeof body?.access_token === 'string' ? body.access_token : '';
  const refreshToken = typeof body?.refresh_token === 'string' ? body.refresh_token : '';
  if (!accessToken || !refreshToken) return json({ error: 'Solicitud inválida.' }, 400);

  const result = await verifyAdminToken(accessToken);
  if (!result.ok) {
    clearSessionCookies(cookies);
    return json(
      { error: result.reason === 'denied' ? 'no_autorizado' : 'error_auth' },
      result.reason === 'denied' ? 403 : 401
    );
  }

  setSessionCookies(cookies, accessToken, refreshToken);
  return json({ success: true });
};

export const DELETE: APIRoute = async ({ cookies }) => {
  clearSessionCookies(cookies);
  return json({ success: true });
};
