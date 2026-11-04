-- Esquema de la base de datos del formulario de inscripción.
-- Ejecutar una vez en Supabase: panel del proyecto → SQL Editor → New query → pegar y "Run".

create table if not exists public.inscripciones (
  id                     uuid primary key default gen_random_uuid(),
  created_at             timestamptz not null default now(),
  nombre                 text not null check (char_length(trim(nombre)) between 1 and 100),
  apellidos              text not null check (char_length(trim(apellidos)) between 1 and 150),
  correo                 text not null check (correo ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  codigo                 text check (char_length(codigo) <= 5000),
  sin_codigo             boolean not null default false,
  acepta_privacidad      boolean not null check (acepta_privacidad),   -- obligatorio: debe ser true
  acepta_comunicaciones  boolean not null default false,
  quiere_reto_empresas   boolean not null default false
);

-- Una sola inscripción por correo (sin distinguir mayúsculas/minúsculas)
create unique index if not exists inscripciones_correo_unico
  on public.inscripciones (lower(correo));

-- RLS activado y SIN políticas: con la clave pública (anon/publishable) no se puede
-- leer ni escribir nada. Solo el servidor de Next.js, con la clave secreta, inserta filas.
alter table public.inscripciones enable row level security;
