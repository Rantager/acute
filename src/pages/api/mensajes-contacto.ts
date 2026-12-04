// src/pages/api/mensajes-contacto.ts
// POST: público (formulario de contacto).  PATCH / DELETE: solo admin (el middleware lo exige).
export const prerender = false;

import type { APIRoute } from 'astro';
import { z } from 'zod';
import { supabase } from '../../lib/supabase';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// ---------------------------------------------------------------------------
// Limitador simple por IP (en memoria). En serverless es "mejor esfuerzo":
// frena ráfagas desde una misma instancia, no sustituye a un captcha.
// ---------------------------------------------------------------------------
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
  }
  return false;
}

const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().max(254).pipe(z.email()),
  phone: z.string().trim().max(30).optional().default(''),
  softwareType: z.enum(['web', 'mobile', 'saas', 'api']).optional().default('web'),
  message: z.string().trim().min(1).max(3000),
  // Honeypot: un campo oculto que las personas no llenan y los bots sí.
  website: z.string().optional().default(''),
});

const idSchema = z.union([z.string().min(1).max(64), z.number()]);

// 1. GUARDAR NUEVO MENSAJE DE CONTACTO (Formulario Público)
export const POST: APIRoute = async ({ request, clientAddress }) => {
  try {
    const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
    let ip = forwarded || '';
    if (!ip) {
      try {
        ip = clientAddress;
      } catch {
        ip = 'unknown';
      }
    }

    if (rateLimited(ip)) {
      return json({ error: 'Demasiados intentos. Intenta de nuevo en unos minutos.' }, 429);
    }

    let raw: unknown;
    try {
      raw = await request.json();
    } catch {
      return json({ error: 'Solicitud inválida.' }, 400);
    }

    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      const campos = parsed.error.issues.map((i) => String(i.path[0] ?? ''));
      return json({ error: 'Revisa los datos del formulario e intenta de nuevo.', campos }, 400);
    }

    const { name, email, phone, softwareType, message, website } = parsed.data;

    // Si el honeypot viene lleno es un bot: respondemos "éxito" sin guardar nada.
    if (website) return json({ message: 'Mensaje guardado exitosamente' });

    const { error } = await supabase.from('mensajes_contacto').insert([
      {
        nombre: name,
        correo: email,
        telefono: phone || 'No especificado',
        detalles_proyecto: `[Tipo: ${softwareType}] ${message}`,
      },
    ]);

    if (error) {
      console.error('[Supabase Error POST]:', error.message);
      return json({ error: 'No pudimos guardar tu mensaje. Intenta de nuevo.' }, 500);
    }

    return json({ message: 'Mensaje guardado exitosamente' });
  } catch (error) {
    console.error('[API Error POST]:', error);
    return json({ error: 'Error interno del servidor' }, 500);
  }
};

// 2. MARCAR COMO LEÍDO (Panel de Administración)
export const PATCH: APIRoute = async ({ request, locals }) => {
  try {
    const body = await request.json();
    const id = idSchema.safeParse(body?.id);
    if (!id.success || typeof body?.leido !== 'boolean') {
      return json({ error: 'Datos inválidos.' }, 400);
    }

    const { data, error } = await locals.admin.db
      .from('mensajes_contacto')
      .update({ leido: body.leido })
      .eq('id', String(id.data))
      .select();

    if (error) throw error;
    return json({ success: true, data });
  } catch (error: any) {
    console.error('[API Error PATCH]:', error?.message);
    return json({ error: 'Error interno del servidor' }, 500);
  }
};

// 3. ELIMINAR MENSAJE (Panel de Administración)
export const DELETE: APIRoute = async ({ request, locals }) => {
  try {
    const body = await request.json();
    const id = idSchema.safeParse(body?.id);
    if (!id.success) return json({ error: 'Datos inválidos.' }, 400);

    const { error } = await locals.admin.db
      .from('mensajes_contacto')
      .delete()
      .eq('id', String(id.data));

    if (error) throw error;
    return json({ success: true });
  } catch (error: any) {
    console.error('[API Error DELETE]:', error?.message);
    return json({ error: 'Error interno del servidor' }, 500);
  }
};
