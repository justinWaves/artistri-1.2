-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — denormalized `works.saved_count` (0009_works_saved_count.sql)
--
-- The Channel's "Popular" sort orders by save count. Counting
-- `saved_works` rows per work on every request is expensive at any
-- scale, so we denormalize the count onto the work itself and
-- maintain it with a trigger.
--
-- Posture:
--   - `saved_count` defaults to 0, `not null`, no negative values.
--   - Trigger increments on insert + decrements on delete on
--     `saved_works`. Idempotent toggling stays correct because
--     each insert/delete is paired one-to-one.
--   - Backfill computed once at migration time from existing rows.
--   - No RLS changes — the column piggybacks on the existing
--     `works_public_read` policy.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.works
  add column if not exists saved_count integer not null default 0;

-- Defensive constraint: counts never go negative.
do $$ begin
  alter table public.works
    add constraint works_saved_count_nonneg check (saved_count >= 0);
exception when duplicate_object then null; end $$;

create index if not exists works_saved_count_desc_idx
  on public.works (saved_count desc, published_at desc nulls last);

-- Trigger function — bumps the parent work row in lock-step with
-- `saved_works` mutations. SECURITY DEFINER so the function can
-- update `works.saved_count` even under the caller's RLS context
-- (the caller can save/unsave but cannot directly bump the count).
create or replace function public.saved_works_sync_saved_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.works
      set saved_count = saved_count + 1
      where id = new.work_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.works
      set saved_count = greatest(saved_count - 1, 0)
      where id = old.work_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists saved_works_sync_saved_count_ins on public.saved_works;
create trigger saved_works_sync_saved_count_ins
  after insert on public.saved_works
  for each row execute function public.saved_works_sync_saved_count();

drop trigger if exists saved_works_sync_saved_count_del on public.saved_works;
create trigger saved_works_sync_saved_count_del
  after delete on public.saved_works
  for each row execute function public.saved_works_sync_saved_count();

-- One-time backfill so the denormalized count matches reality at
-- migration time. Safe to re-run because we assign rather than
-- accumulate.
update public.works w
  set saved_count = coalesce(c.cnt, 0)
  from (
    select work_id, count(*)::int as cnt
      from public.saved_works
      group by work_id
  ) c
  where c.work_id = w.id;

comment on column public.works.saved_count is
  'Denormalized count of saved_works rows referencing this work. '
  'Maintained by saved_works_sync_saved_count trigger. Powers the '
  'Channel "Popular" sort.';
