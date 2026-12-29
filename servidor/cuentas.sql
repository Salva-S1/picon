-- Los usuarios de Picón: nombre y clave de 4 números. Se corre en Supabase → SQL Editor. Se puede repetir sin perder nada.
-- La tabla está cerrada: desde afuera solo se llega por las funciones de abajo, que piden la clave o la llave del celular.
create extension if not exists pgcrypto with schema extensions;
create table if not exists public.picon_usuarios (
  nombre text primary key,
  clave  text not null,                  -- cifrada
  llaves text[] not null default '{}',   -- una por celular, también cifradas
  datos  jsonb not null,
  rev    integer not null default 1,     -- sube con cada cambio: así dos celulares no se pisan
  fallos integer not null default 0,
  hasta  timestamptz,                    -- después de 5 fallos hay que esperar
  creado timestamptz not null default now(),
  ts     timestamptz not null default now()
);
alter table public.picon_usuarios enable row level security;
revoke all on table public.picon_usuarios from public, anon, authenticated;

-- Lo que los demás tienen anotado de mí: con eso vuelven puntajes, deudas y salas aunque mi celular esté en blanco.
create or replace function public.picon_otros(p_u text) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(s.x), '[]'::jsonb) from (
    select jsonb_build_object('yo', o.datos->'yo', 'r', o.datos->'riv'->p_u, 'q', (
      select coalesce(jsonb_agg(q.value), '[]'::jsonb)
      from jsonb_each(case when jsonb_typeof(o.datos->'piques') = 'object' then o.datos->'piques' else '{}'::jsonb end) q
      where q.value->>'u' = p_u)) as x
    from public.picon_usuarios o
    where char_length(p_u) = 10 and jsonb_typeof(o.datos->'riv') = 'object' and o.datos->'riv' ? p_u
    order by o.ts desc limit 40) s
$$;

create or replace function public.picon_llave(p_llave text) returns text language sql immutable security definer set search_path = '' as $$
  select encode(extensions.digest(coalesce(p_llave, ''), 'sha256'), 'hex')
$$;

create or replace function public.picon_crea(p_nombre text, p_clave text, p_datos jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare n text := lower(btrim(p_nombre)); k text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  if n is null or char_length(n) not between 1 and 20 or p_clave is null or p_clave !~ '^[0-9]{4}$'
     or jsonb_typeof(p_datos) is distinct from 'object' or octet_length(p_datos::text) > 400000 then return '{"error":"datos"}'; end if;
  if (select count(*) from public.picon_usuarios) >= 300 then return '{"error":"lleno"}'; end if;
  insert into public.picon_usuarios (nombre, clave, llaves, datos)
    values (n, extensions.crypt(p_clave, extensions.gen_salt('bf', 8)), array[public.picon_llave(k)], p_datos) on conflict (nombre) do nothing;
  if not found then return '{"error":"existe"}'; end if;
  return jsonb_build_object('llave', k, 'rev', 1, 'otros', public.picon_otros(p_datos->'yo'->>'u'));
end $$;

create or replace function public.picon_entra(p_nombre text, p_clave text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare f public.picon_usuarios; k text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  select * into f from public.picon_usuarios where nombre = lower(btrim(p_nombre)) for update;
  if not found then return '{"error":"no"}'; end if;
  if f.hasta > now() then return jsonb_build_object('error', 'espera', 'min', ceil(extract(epoch from f.hasta - now()) / 60)); end if;
  if p_clave is null or f.clave <> extensions.crypt(p_clave, f.clave) then
    update public.picon_usuarios set fallos = f.fallos + 1,
      hasta = case when f.fallos + 1 >= 5 then now() + make_interval(mins => least(power(2, least(f.fallos - 4, 11))::int, 1440)) end where nombre = f.nombre;
    return '{"error":"clave"}';
  end if;
  update public.picon_usuarios set fallos = 0, hasta = null, llaves = (array[public.picon_llave(k)] || llaves)[1:8] where nombre = f.nombre;
  return jsonb_build_object('llave', k, 'rev', f.rev, 'datos', f.datos, 'otros', public.picon_otros(f.datos->'yo'->>'u'));
end $$;

create or replace function public.picon_lee(p_nombre text, p_llave text, p_rev integer) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare f public.picon_usuarios;
begin
  select * into f from public.picon_usuarios where nombre = p_nombre and public.picon_llave(p_llave) = any (llaves);
  if not found then return '{"error":"llave"}'; end if;
  return jsonb_build_object('rev', f.rev, 'datos', case when f.rev is distinct from p_rev then f.datos end, 'otros', public.picon_otros(f.datos->'yo'->>'u'));
end $$;

create or replace function public.picon_guarda(p_nombre text, p_llave text, p_rev integer, p_datos jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare f public.picon_usuarios;
begin
  if jsonb_typeof(p_datos) is distinct from 'object' or octet_length(p_datos::text) > 400000 then return '{"error":"datos"}'; end if;
  select * into f from public.picon_usuarios where nombre = p_nombre and public.picon_llave(p_llave) = any (llaves) for update;
  if not found then return '{"error":"llave"}'; end if;
  if f.rev is distinct from p_rev then return jsonb_build_object('error', 'rev', 'rev', f.rev, 'datos', f.datos); end if;
  update public.picon_usuarios set datos = p_datos, rev = f.rev + 1, ts = now() where nombre = f.nombre;
  return jsonb_build_object('rev', f.rev + 1);
end $$;

create or replace function public.picon_cambia_clave(p_nombre text, p_llave text, p_clave text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_clave is null or p_clave !~ '^[0-9]{4}$' then return '{"error":"datos"}'; end if;
  update public.picon_usuarios set clave = extensions.crypt(p_clave, extensions.gen_salt('bf', 8)), fallos = 0, hasta = null where nombre = p_nombre and public.picon_llave(p_llave) = any (llaves);
  if not found then return '{"error":"llave"}'; end if;
  return '{"ok":true}';
end $$;

revoke all on function public.picon_otros(text), public.picon_llave(text), public.picon_crea(text, text, jsonb), public.picon_entra(text, text), public.picon_lee(text, text, integer), public.picon_guarda(text, text, integer, jsonb), public.picon_cambia_clave(text, text, text) from public, anon, authenticated;
grant execute on function public.picon_crea(text, text, jsonb), public.picon_entra(text, text), public.picon_lee(text, text, integer), public.picon_guarda(text, text, integer, jsonb), public.picon_cambia_clave(text, text, text) to anon;
notify pgrst, 'reload schema';
select 'listo' as resultado, count(*) as usuarios from public.picon_usuarios;
