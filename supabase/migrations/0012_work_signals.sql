-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — work_signals (0012_work_signals.sql)
--
-- Lightweight per-(profile, work) signal log. Drives:
--
--   - "Not interested in this work"   → dismissed
--   - "Don't show me this artist"     → not_interested_artist
--   - "Don't show me this content type" → not_interested_type
--   - "Viewed in the Channel"         → viewed (analytics-lite)
--
-- The Channel query filters out works that the current profile has
-- a `not_interested_artist` or `not_interested_type` signal
-- against. Settings → Taste signals exposes these so the user can
-- audit / unsuppress.
--
-- We deliberately do NOT split this into separate tables. PM's
-- recommendation: behaviors are *signals*, not first-class
-- entities. Keep them in one append-only log so future "Likes",
-- "Replays", "Shares" can land here without N more migrations.
-- ─────────────────────────────────────────────────────────────────────────────

do $$ begin
  create type public.work_signal_type as enum (
    'viewed',
    'dismissed',
    'not_interested_artist',
    'not_interested_type'
  );
exception when duplicate_object then null; end $$;

create table if not exists public.work_signals (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  work_id     uuid not null references public.works(id)    on delete cascade,
  signal_type public.work_signal_type not null,
  created_at  timestamptz not null default now()
);

-- One-of-kind suppression signals must be unique per (profile,
-- work, type). `viewed` is allowed to repeat. Partial unique
-- indexes make this enforceable without splitting the table.
create unique index if not exists work_signals_dismissed_uniq
  on public.work_signals (profile_id, work_id)
  where signal_type = 'dismissed';

create unique index if not exists work_signals_not_interested_artist_uniq
  on public.work_signals (profile_id, work_id)
  where signal_type = 'not_interested_artist';

create unique index if not exists work_signals_not_interested_type_uniq
  on public.work_signals (profile_id, work_id)
  where signal_type = 'not_interested_type';

create index if not exists work_signals_profile_idx
  on public.work_signals (profile_id, signal_type, created_at desc);

create index if not exists work_signals_work_idx
  on public.work_signals (work_id, signal_type);

alter table public.work_signals enable row level security;

drop policy if exists "work_signals_self_read" on public.work_signals;
create policy "work_signals_self_read"
  on public.work_signals for select
  using (profile_id = auth.uid() or public.is_admin());

drop policy if exists "work_signals_self_write" on public.work_signals;
create policy "work_signals_self_write"
  on public.work_signals for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

comment on table public.work_signals is
  'Append-only behavioral signals on (profile, work). Drives the '
  'Channel suppression rules ("not interested in this artist / type") '
  'and the Settings → Taste signals audit surface.';
