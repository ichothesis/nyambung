-- Benang Merah — Supabase schema + RLS
-- Run this in the Supabase SQL editor (or `supabase db` / psql) once.
-- Safe to re-run: uses IF NOT EXISTS / drop-and-recreate for policies.

-- ------------------------------------------------------------------ --
-- Tables
-- ------------------------------------------------------------------ --

create table if not exists public.puzzles (
  id           uuid primary key default gen_random_uuid(),
  puzzle_date  date not null unique,
  -- groups: array of 4 objects, each:
  --   { "difficulty": 1-4, "name": "Kategori", "words": ["W1","W2","W3","W4"] }
  groups       jsonb not null,
  is_published boolean not null default false,
  created_at   timestamptz not null default now()
);

create table if not exists public.plays (
  id          uuid primary key default gen_random_uuid(),
  puzzle_date date not null,
  won         boolean not null,
  mistakes    int not null,
  created_at  timestamptz not null default now()
);

-- Keep mistakes in a sane range (0–4). Guarded so re-running won't error.
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'plays_mistakes_range'
  ) then
    alter table public.plays
      add constraint plays_mistakes_range check (mistakes >= 0 and mistakes <= 4);
  end if;
end $$;

-- ------------------------------------------------------------------ --
-- Row Level Security
-- ------------------------------------------------------------------ --

alter table public.puzzles enable row level security;
alter table public.plays   enable row level security;

-- puzzles: the anon/public roles get NO direct access. There is deliberately
-- no SELECT policy, and we revoke table grants too. The browser never queries
-- puzzles; the Next.js server reads today's published row with the service-role
-- key (which bypasses RLS) and returns only that row — so tomorrow's answers
-- can't be scraped via the anon key.
revoke all on public.puzzles from anon, authenticated;

-- plays: allow anonymous INSERT only (no PII, no select).
grant insert on public.plays to anon, authenticated;
revoke select, update, delete on public.plays from anon, authenticated;

drop policy if exists "anon can insert plays" on public.plays;
create policy "anon can insert plays"
  on public.plays
  for insert
  to anon, authenticated
  with check (true);

-- ------------------------------------------------------------------ --
-- Helpful index for analytics queries by day (run as the table owner).
-- ------------------------------------------------------------------ --
create index if not exists plays_puzzle_date_idx on public.plays (puzzle_date);
