-- ============================================================================
-- MAFEZ Spa (RUT 78.027.157-4) — Esquema Base de Datos Supabase
-- Ejecuta este script en Supabase -> SQL Editor -> New Query -> Run
-- ============================================================================

create extension if not exists pgcrypto;

create table if not exists public.solicitudes_diagnostico (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  folio text not null,
  empresa text not null,
  contacto text not null,
  correo text not null,
  telefono text not null,
  plan_interes text not null,
  detalle text,
  estado text not null default 'pendiente',
  origen text not null default 'web-mafez-spa'
);

create index if not exists idx_solicitudes_created_at
  on public.solicitudes_diagnostico (created_at desc);

create index if not exists idx_solicitudes_folio
  on public.solicitudes_diagnostico (folio);

-- Seguridad a nivel de filas (Row Level Security)
alter table public.solicitudes_diagnostico enable row level security;

-- Permite que el sitio web inserte nuevas solicitudes (sin exponer lectura pública)
drop policy if exists "Permitir ingreso web de solicitudes" on public.solicitudes_diagnostico;
create policy "Permitir ingreso web de solicitudes"
  on public.solicitudes_diagnostico
  for insert
  to anon, authenticated
  with check (true);

-- Solo usuarios autenticados del panel de Mafez pueden consultar o actualizar registros
drop policy if exists "Lectura exclusiva administracion Mafez" on public.solicitudes_diagnostico;
create policy "Lectura exclusiva administracion Mafez"
  on public.solicitudes_diagnostico
  for select
  to authenticated
  using (true);

