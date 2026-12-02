// src/lib/auth.ts
// Autenticación del panel admin, siempre validada en el SERVIDOR.
// El navegador nunca decide quién es admin: solo guarda cookies HttpOnly con los tokens de Supabase.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AstroCookies } from 'astro';

export const ACCESS_COOKIE = 'acute_at';
export const REFRESH_COOKIE = 'acute_rt';

const ACCESS_MAX_AGE = 60 * 60; // 1 hora (igual que el JWT de Supabase por defecto)
const REFRESH_MAX_AGE = 60 * 60 * 24 * 7; // 7 días

export interface AdminSession {
  email: string;
  name: string;
  avatar: string;
  /** Cliente de Supabase que actúa COMO el usuario autenticado (respeta RLS). */
  db: SupabaseClient;
}

function env(name: string): string {
  return (
    (import.meta.env[name] as string | undefined) ||
    (typeof process !== 'undefined' ? process.env[name] : undefined) ||
    ''
  );
}

function supabaseUrl() {
  return env('SUPABASE_URL') || env('PUBLIC_SUPABASE_URL');
}

function supabaseKey() {
  return env('SUPABASE_ANON_KEY') || env('PUBLIC_SUPABASE_ANON_KEY');
}

/** Cliente de servidor. Con `token`, las consultas se ejecutan con el rol `authenticated` del usuario. */
export function serverClient(token?: string): SupabaseClient {
  return createClient(supabaseUrl(), supabaseKey(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    realtime: { transport: class {} as any },
    global: token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
  });
}

export function setSessionCookies(cookies: AstroCookies, accessToken: string, refreshToken: string) {
  const base = {
    path: '/',
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: 'lax' as const,
  };
  cookies.set(ACCESS_COOKIE, accessToken, { ...base, maxAge: ACCESS_MAX_AGE });
  cookies.set(REFRESH_COOKIE, refreshToken, { ...base, maxAge: REFRESH_MAX_AGE });
}

export function clearSessionCookies(cookies: AstroCookies) {
  cookies.delete(ACCESS_COOKIE, { path: '/' });
  cookies.delete(REFRESH_COOKIE, { path: '/' });
}

type Verified =
  | { ok: true; session: AdminSession }
  | { ok: false; reason: 'invalid' | 'denied' };

/** Verifica el token con Supabase y confirma que el correo esté en la lista blanca `usuarios_autorizados`. */
export async function verifyAdminToken(token: string): Promise<Verified> {
  const { data, error } = await serverClient().auth.getUser(token);
  const user = data?.user;
  if (error || !user?.email) return { ok: false, reason: 'invalid' };

  const email = user.email.trim().toLowerCase();
  const db = serverClient(token);

  const { data: allowed, error: allowError } = await db
    .from('usuarios_autorizados')
    .select('correo')
    .eq('correo', email)
    .maybeSingle();

  if (allowError || !allowed) return { ok: false, reason: 'denied' };

  const meta = user.user_metadata || {};
  return {
    ok: true,
    session: {
      email,
      name: meta.full_name || meta.name || 'Administrador Acute',
      avatar: meta.avatar_url || meta.picture || '',
      db,
    },
  };
}

/**
 * Resuelve la sesión admin a partir de las cookies. Si el access token venció,
 * lo renueva con el refresh token y actualiza las cookies.
 */
export async function resolveAdmin(cookies: AstroCookies): Promise<Verified> {
  const access = cookies.get(ACCESS_COOKIE)?.value;
  const refresh = cookies.get(REFRESH_COOKIE)?.value;

  if (access) {
    const result = await verifyAdminToken(access);
    if (result.ok || result.reason === 'denied') return result;
  }

  if (refresh) {
    const { data, error } = await serverClient().auth.refreshSession({ refresh_token: refresh });
    if (!error && data.session) {
      const result = await verifyAdminToken(data.session.access_token);
      if (result.ok) {
        setSessionCookies(cookies, data.session.access_token, data.session.refresh_token);
      }
      return result;
    }
  }

  return { ok: false, reason: 'invalid' };
}
