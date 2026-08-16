-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — works.hero_media (0016_works_hero_media.sql)
--
-- Adds the minimum schema needed for the Channel Stage prototype: one
-- primary hero asset per work, with enough metadata for the
-- `<ChannelScreen>` component to render it adaptively (rounded glass
-- frame, ambient blurred fill, contain/cover fit) on both portrait
-- mobile and landscape desktop without forcing creators to upload
-- separate hero assets per surface.
--
-- # Product rule (from the Channel Stage prototype brief)
--
--   - One primary hero asset per work. The platform adapts.
--   - Hero can be image (album cover, painting, photograph, dish) or
--     video (Spotify-Canvas-style loop, performance clip, animated
--     artwork). No multiple renditions yet — single URL.
--   - Aspect ratio is captured so the screen frame can decide whether
--     to letterbox (`contain`) or fill (`cover`). For 9:16 video on
--     desktop, the screen renders the video centered with an ambient
--     blurred backdrop filling the empty horizontal space.
--   - Video heroes can carry a poster image URL (used as the
--     `<video poster>` attribute and as the cover for off-screen
--     neighbour previews where autoplay is paused).
--
-- # What's NOT in this migration (deferred to later sprints)
--
--   - Multiple renditions (mobile-encoded vs desktop-encoded video,
--     thumbnail strips, blurhash). Live with one URL for now.
--   - Focal point coordinates (x/y) for smart cropping.
--   - Asset references — we store raw URLs on `works` to keep the
--     prototype simple. A future migration can lift hero into the
--     `media_assets` table proper, with a `works.hero_asset_id` FK.
--   - Audio hero (snippet already lives in `snippet_*` columns from
--     0010 and is orthogonal to the hero visual).
--   - Backfill from `media_assets` covers. The existing `pickCover`
--     query in `packages/db/src/queries/works.ts` keeps working as a
--     fallback when `hero_media_url` is null — the gallery card
--     thumbnail in the new playback bar still draws from it.
--
-- # Why three enums (not text + check constraints)
--
-- Matches the established pattern of `work_medium` / `work_status`
-- from `0001_initial_schema.sql`. Cheaper to extend later (`alter
-- type … add value`) than to re-type text columns. Aligned with the
-- `media_asset_type` / `media_visibility` precedent.
--
-- # Additive only, safe to re-run
--
-- All `if not exists` / `do $$ … duplicate_object` guards. No data
-- mutation. Existing works keep rendering through `pickCover()`
-- until they're republished with hero metadata.
-- ─────────────────────────────────────────────────────────────────────────────

-- Enums ----------------------------------------------------------------------

do $$ begin
  create type public.work_hero_media_type as enum (
    'image',
    'video'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.work_hero_aspect as enum (
    'portrait',
    'square',
    'landscape',
    'unknown'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.work_hero_fit_mode as enum (
    'contain',
    'cover'
  );
exception when duplicate_object then null; end $$;

-- Columns --------------------------------------------------------------------

alter table public.works
  add column if not exists hero_media_url   text,
  add column if not exists hero_media_type  public.work_hero_media_type,
  add column if not exists hero_aspect      public.work_hero_aspect    default 'unknown',
  add column if not exists hero_fit_mode    public.work_hero_fit_mode  default 'cover',
  add column if not exists hero_poster_url  text;

-- Sanity constraint: if there's no hero asset, the typed fields stay
-- in their defaults (or null). When `hero_media_url` is set, the
-- media type must also be set so the renderer never has to guess
-- whether to render an <img> or a <video>. The aspect/fit defaults
-- ('unknown' / 'cover') are forgiving; the renderer treats unknown
-- aspect as cover-mode and skips ambient backdrop.

do $$ begin
  alter table public.works
    add constraint works_hero_media_type_required
    check (hero_media_url is null or hero_media_type is not null);
exception when duplicate_object then null; end $$;

-- Comments -------------------------------------------------------------------

comment on column public.works.hero_media_url is
  'Primary hero asset URL for the Channel Stage. One adaptive asset '
  'per work (image OR video); the rendered frame chooses fit/letterbox '
  'from `hero_aspect` + `hero_fit_mode`. Null = legacy work; UI falls '
  'back to first public media_assets image via pickCover().';

comment on column public.works.hero_media_type is
  'Whether `hero_media_url` points at an <img> source or a <video> '
  'source. Required when `hero_media_url` is set.';

comment on column public.works.hero_aspect is
  'Native aspect ratio of the hero asset. Drives the ChannelScreen '
  'render strategy (portrait video gets letterboxed on desktop with '
  'an ambient blurred backdrop; square album art centers on mobile).';

comment on column public.works.hero_fit_mode is
  'How the hero asset fills the rounded screen frame. `cover` (default) '
  'edge-to-edge for music canvases and film clips; `contain` for '
  'paintings/photography/object art that must never be cropped.';

comment on column public.works.hero_poster_url is
  'Optional poster image used as the <video poster> attribute and as '
  'the still-frame fallback shown for off-screen neighbour works '
  '(autoplay is paused on neighbours to keep the page calm).';
