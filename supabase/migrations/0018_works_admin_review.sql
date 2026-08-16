-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — admin review metadata on works (0018)
--
-- WS4 admin work-review queue. When an admin requests changes on a
-- submitted work, the note is stored here so the creator (future
-- surface) and the admin queue can show why a work was sent back.
-- `admin_reviewed_at` stamps the most recent moderation action.
--
-- Both columns are nullable + additive; existing works are unchanged.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.works
  add column if not exists admin_review_note text,
  add column if not exists admin_reviewed_at timestamptz;

comment on column public.works.admin_review_note is
  'Latest admin moderation note (set by Request changes in /admin/works). '
  'Null when the work has never been sent back.';

comment on column public.works.admin_reviewed_at is
  'When an admin last took a review action (approve / request changes / '
  'feature / remove) on this work.';
