# `low-tide-songs/` seed media

Placeholder hero assets for the `low-tide-songs` seed work (Mara Okafor) so
the Channel Stage at `/app/discover` renders end-to-end out of the box.

## What ships in the repo today

- **`cover.svg`** — hand-authored square placeholder cover image
  (1200×1200, coastal palette). Referenced from `supabase/seed.sql`
  as both `works.hero_media_url` (with `hero_media_type='image'`,
  `hero_aspect='square'`, `hero_fit_mode='cover'`) **and** as the
  poster image / canonical `media_assets` cover row.

That's enough for the Channel Stage to render the rounded screen
with the cover. The snippet playback bar stays hidden while
`works.snippet_url` is null.

## Optional upgrades (drop the files in, restart, done)

These are not committed because they are binary and the prototype
doesn't need them to demonstrate the surface. Add either / both to
this directory and the existing schema fields will pick them up
without code changes:

- **`loop.mp4`** — a short (10–20s) silent ambient video loop in
  portrait (9:16) or square (1:1). To activate, in
  `supabase/seed.sql` flip the `low-tide-songs` row's hero fields:

  ```sql
  hero_media_url   = '/seed/low-tide-songs/loop.mp4',
  hero_media_type  = 'video',
  hero_aspect      = 'portrait',  -- or 'square' / 'landscape'
  hero_fit_mode    = 'cover',
  hero_poster_url  = '/seed/low-tide-songs/cover.svg'
  ```

- **`snippet.mp3`** — a ~30s audible excerpt from the actual track.
  Activate in `supabase/seed.sql`:

  ```sql
  snippet_url           = '/seed/low-tide-songs/snippet.mp3',
  snippet_start_seconds = 0,
  snippet_end_seconds   = 30
  ```

## Long-term home

This `/seed/` directory is for prototype convenience only. Once the
upload-intent API supports audio + video, real creator assets land
in Cloudflare R2 with `works.hero_media_url` pointed at the CDN
URL (`https://cdn.artistri.com/public/creators/.../hero.mp4`). At
that point the `/seed/` files can be deleted and the seed.sql row
updated to reference the R2-hosted assets.
