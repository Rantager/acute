// src/middleware.ts
// Guardia central: todo lo que sea /admin/* y las APIs privadas exige sesión admin válida.
import { defineMiddleware } from 'astro:middleware';
import { clearSessionCookies, resolveAdmin } from './lib/auth';

function isPublicRoute(pathname: string, method: string): boolean {
  if (pathname === '/admin/login' || pathname === '/admin/login/') return true;
  if (pathname.startsWith('/api/auth/')) return true;
  // Único endpoint público: enviar el formulario de contacto
  if (pathname === '/api/mensajes-contacto' && method === 'POST') return true;
  return false;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  const isAdminArea = pathname.startsWith('/admin');
  const isApi = pathname.startsWith('/api/');

  if (!isAdminArea && !isApi) return next();

  const method = context.request.method;

  // Protección CSRF: las peticiones que modifican datos deben venir de nuestro propio origen.
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    const origin = context.request.headers.get('origin');
    if (origin && origin !== context.url.origin) {
      return new Response(JSON.stringify({ error: 'Origen no permitido.' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  if (isPublicRoute(pathname, method)) return next();

  const result = await resolveAdmin(context.cookies);

  if (!result.ok) {
    if (result.reason === 'denied') clearSessionCookies(context.cookies);

    if (isApi) {
      return new Response(JSON.stringify({ error: 'No autorizado.' }), {
        status: result.reason === 'denied' ? 403 : 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return context.redirect(
      result.reason === 'denied' ? '/admin/login?error=no_autorizado' : '/admin/login'
    );
  }

  context.locals.admin = result.session;

  const response = await next();
  // Nada del panel ni de las APIs privadas debe quedar en caché.
  response.headers.set('Cache-Control', 'no-store');
  return response;
});
