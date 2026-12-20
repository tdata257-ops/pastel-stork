-- ============================================================
--  Invitacion de revelacion de genero - esquema completo
--  Pega TODO este script en TU Supabase propio:
--     Supabase -> SQL Editor -> New query -> pegar -> Run
--  Es seguro ejecutarlo varias veces (no duplica ni falla).
-- ============================================================

-- ------------------------------------------------------------
-- 1) Confirmaciones de asistencia (privada)
--    Los invitados pueden INSERTAR, pero NADIE puede leerlas
--    desde el navegador. Solo el servidor (service_role) lee.
-- ------------------------------------------------------------
create table if not exists public.rsvps (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null check (char_length(full_name) between 1 and 120),
  attending   boolean not null,
  companions  int not null default 0 check (companions between 0 and 10),
  message     text check (char_length(message) <= 1000),
  prediction  text check (prediction in ('nino','nina')),
  created_at  timestamptz not null default now()
);

alter table public.rsvps enable row level security;

grant insert on public.rsvps to anon, authenticated;
grant all on public.rsvps to service_role;

drop policy if exists "Anyone can submit rsvp" on public.rsvps;
create policy "Anyone can submit rsvp"
  on public.rsvps for insert
  to anon, authenticated
  with check (true);

-- ------------------------------------------------------------
-- 2) Deseos publicos (carrusel de mensajes)
--    Cualquiera puede leer y publicar, con limites de texto.
-- ------------------------------------------------------------
create table if not exists public.guest_wishes (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  guest_name  text not null,
  message     text not null,
  constraint wishes_name_length    check (char_length(btrim(guest_name)) between 2 and 120),
  constraint wishes_message_length check (char_length(btrim(message)) between 1 and 1000)
);

alter table public.guest_wishes enable row level security;

grant select, insert on public.guest_wishes to anon, authenticated;
grant all on public.guest_wishes to service_role;

drop policy if exists "Guests can read public wishes" on public.guest_wishes;
create policy "Guests can read public wishes"
  on public.guest_wishes for select
  to anon, authenticated
  using (true);

drop policy if exists "Guests can publish wishes" on public.guest_wishes;
create policy "Guests can publish wishes"
  on public.guest_wishes for insert
  to anon, authenticated
  with check (
    char_length(btrim(guest_name)) between 2 and 120
    and char_length(btrim(message)) between 1 and 1000
  );
