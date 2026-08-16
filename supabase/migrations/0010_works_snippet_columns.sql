-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — music snippet columns on works (0010_works_snippet_columns.sql)
--
-- The Channel + Work Viewer surface a 30–60 second preview clip for
-- music works. Full streams are unlocked at Collect time (Phase 7,
-- credits) — the snippet is what's free to play.
--
-- We store snippet metadata directly on `works` rather than as a
-- separate audio entity because:
--   - There is exactly one snippet per work (one canonical "this
--     is what people hear when discovering this song").
--   - The snippet URL points at the same media_asset the full
--     track will eventually use; only the playback range differs.
--   - Migrating to a separate `audio_clips` table later is trivial
--     if we ever need multiple snippets per work.
--
-- All three columns are nullable. Only `medium = 'music'` works
-- populate them; visual works ignore them entirely.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.works
  add column if not exists snippet_url text,
  add column if not exists snippet_start_seconds integer,
  add column if not exists snippet_end_seconds integer;

-- Snippet length sanity: 0 ≤ start < end ≤ start + 90 seconds.
-- The Work Viewer renders the snippet UI when all three columns
-- are non-null; null leaves the player in "no preview available"
-- state.
do $$ begin
  alter table public.works
    add constraint works_snippet_range_check
    check (
      snippet_start_seconds is null
      and snippet_end_seconds is null
      or (
        snippet_start_seconds is not null
        and snippet_end_seconds is not null
        and snippet_start_seconds >= 0
        and snippet_end_seconds > snippet_start_seconds
        and snippet_end_seconds - snippet_start_seconds <= 90
      )
    );
exception when duplicate_object then null; end $$;

comment on column public.works.snippet_url is
  'Public URL of a free preview audio clip (30–60s). Music-only. '
  'Populated by the creator at upload time.';
comment on column public.works.snippet_start_seconds is
  'Start offset (seconds) into the snippet_url track. Defaults to 0.';
comment on column public.works.snippet_end_seconds is
  'End offset (seconds). Must be > start, ≤ start + 90.';
