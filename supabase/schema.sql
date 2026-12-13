-- Supabase schema for Digital Wedding Invitation
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(guest_name) between 1 and 80),
  attending boolean not null,
  guest_count smallint not null default 1 check (guest_count between 0 and 10),
  created_at timestamptz not null default now()
);

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(guest_name) between 1 and 80),
  message text not null check (char_length(message) between 1 and 500),
  created_at timestamptz not null default now()
);

create index if not exists wishes_created_at_idx on public.wishes (created_at desc);

alter table public.rsvps enable row level security;
alter table public.wishes enable row level security;

-- Anyone (anon) can insert; only wishes are publicly readable; RSVPs are NOT public.
drop policy if exists "anon insert rsvps" on public.rsvps;
create policy "anon insert rsvps"
  on public.rsvps
  for insert
  to anon
  with check (true);

drop policy if exists "anon insert wishes" on public.wishes;
create policy "anon insert wishes"
  on public.wishes
  for insert
  to anon
  with check (true);

drop policy if exists "anon read wishes" on public.wishes;
create policy "anon read wishes"
  on public.wishes
  for select
  to anon
  using (true);
