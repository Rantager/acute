-- =====================================================================
-- Acute: políticas de seguridad (RLS) para Supabase
-- Ejecutar en Supabase > SQL Editor.  ORDEN IMPORTANTE:
--   1) Ejecuta la PARTE 1 (es aditiva, no rompe nada).
--   2) Despliega el código nuevo y comprueba que entras al panel.
--   3) Ejecuta la PARTE 2 (cierra el acceso anónimo).
-- =====================================================================

-- ---------------------------------------------------------------------
-- PARTE 1 · Permisos para el rol `authenticated` (tú y tu socio, tras Google)
-- ---------------------------------------------------------------------

-- Cada admin solo puede leer SU propia fila de la lista blanca.
drop policy if exists "admin lee su fila" on public.usuarios_autorizados;
create policy "admin lee su fila" on public.usuarios_autorizados
  for select to authenticated
  using (lower(correo) = lower(auth.jwt() ->> 'email'));

-- Los admins (cualquier usuario autenticado que esté en la lista blanca) gestionan el resto.
-- Importante: "authenticated" por sí solo no basta, porque cualquiera con cuenta de Google
-- podría autenticarse. Por eso cada política exige estar en usuarios_autorizados.
create or replace function public.es_admin_acute() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.usuarios_autorizados
    where lower(correo) = lower(auth.jwt() ->> 'email')
  );
$$;

do $$
declare t text;
begin
  foreach t in array array['clientes','proyectos','mensajes_contacto','cotizaciones_proyectos']
  loop
    execute format('drop policy if exists "admin total" on public.%I', t);
    execute format(
      'create policy "admin total" on public.%I for all to authenticated
         using (public.es_admin_acute()) with check (public.es_admin_acute())', t);
  end loop;
end $$;

-- El formulario público solo puede INSERTAR mensajes (nunca leer, editar ni borrar).
drop policy if exists "publico inserta mensajes" on public.mensajes_contacto;
create policy "publico inserta mensajes" on public.mensajes_contacto
  for insert to anon
  with check (true);

-- ---------------------------------------------------------------------
-- PARTE 2 · Cerrar el acceso anónimo (ejecutar SOLO después de verificar el panel)
-- ---------------------------------------------------------------------

-- 2a. Mira qué políticas existen hoy y busca las que den acceso a `anon`/`public`:
--     select schemaname, tablename, policyname, roles, cmd from pg_policies
--     where schemaname = 'public' order by tablename;
--
-- 2b. Borra las que no sean "admin total", "admin lee su fila" ni "publico inserta mensajes":
--     drop policy "<nombre>" on public.<tabla>;
--
-- 2c. Activa RLS en todas las tablas (si ya está activo no pasa nada):
alter table public.usuarios_autorizados   enable row level security;
alter table public.clientes               enable row level security;
alter table public.proyectos              enable row level security;
alter table public.mensajes_contacto      enable row level security;
alter table public.cotizaciones_proyectos enable row level security;

-- 2d. Prueba: con la clave anónima (sin sesión) estas consultas deben devolver 0 filas o error:
--     select * from public.mensajes_contacto;  -- desde el cliente con la anon key
