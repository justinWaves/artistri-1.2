-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — collected_works (0011_collected_works.sql)
--
-- Collect ≠ Save.
--
--   Saved     = "I want to remember this."           (saved_works)
--   Collected = "I want to own / support / unlock."  (collected_works)
--
-- During private beta, Collect is FREE — the `credit_cost` column
-- records what the action would have cost so we can reconcile the
-- transition to real credits later without losing attribution. No
-- balance is debited in this slice (see migration 0014 for the
-- profiles.credits_balance scaffold).
--
-- RLS mirrors saved_works exactly: a profile can read + write its
-- own collected rows; admins see everything; nobody sees other
-- collectors' libraries.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.collected_works (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  work_id     uuid not null references public.works(id)    on delete cascade,
  collected_at timestamptz not null default now(),
  -- `credit_cost` is recorded but no balance is debited yet.
  -- Populated by the collect action with the price of the work at
  -- the time of collect (0 during private beta).
  credit_cost integer not null default 0 check (credit_cost >= 0),
  unique (profile_id, work_id)
);

create index if not exists collected_works_profile_idx
  on public.collected_works (profile_id, collected_at desc);
create index if not exists collected_works_work_idx
  on public.collected_works (work_id);

alter table public.collected_works enable row level security;

drop policy if exists "collected_works_self_read" on public.collected_works;
create policy "collected_works_self_read"
  on public.collected_works for select
  using (profile_id = auth.uid() or public.is_admin());

drop policy if exists "collected_works_self_write" on public.collected_works;
create policy "collected_works_self_write"
  on public.collected_works for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

comment on table public.collected_works is
  'Collector "owned/supported/unlocked" library. Distinct from '
  'saved_works (the "remember this" library). Free during private '
  'beta; credit_cost recorded for future reconciliation.';
