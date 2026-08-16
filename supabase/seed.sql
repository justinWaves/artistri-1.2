-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — seed data
--
-- This seed creates demonstration content with stable UUIDs so the public
-- routes have something to render before any real creators are onboarded.
-- It does NOT create auth.users — link real users via the admin portal.
-- ─────────────────────────────────────────────────────────────────────────────

-- Creators ---------------------------------------------------------------------
insert into public.creators (
  id, slug, artist_name, bio, location, website_url, instagram_url,
  status, verification_status
) values
  (
    '11111111-1111-1111-1111-111111111111',
    'mara-okafor',
    'Mara Okafor',
    'Composer and field-recorder working in the space between ambient music and place. Records on a 1970s Nagra and an iPhone, in roughly equal measure.',
    'Lagos / London',
    'https://example.com/mara',
    'https://instagram.com/example_mara',
    'curated',
    'identity_verified'
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'theo-ines',
    'Theo Ines',
    'Painter and printmaker. Works on linen with hand-mixed casein. Studio practice rooted in long, slow looking.',
    'Mexico City',
    'https://example.com/theo',
    null,
    'curated',
    'curated'
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'sasha-marin',
    'Sasha Marin',
    'Documentary photographer. Long-form portraits of people who make things by hand.',
    'Reykjavík',
    null,
    null,
    'onboarded',
    'unverified'
  )
on conflict (id) do nothing;

-- Works ------------------------------------------------------------------------
insert into public.works (
  id, creator_id, slug, title, subtitle, medium, status,
  story, process_notes, ai_assistance_disclosure, rights_confirmed, published_at
) values
  (
    'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '11111111-1111-1111-1111-111111111111',
    'low-tide-songs',
    'Low Tide Songs',
    'A six-piece song cycle recorded on the Suffolk coast.',
    'music',
    'featured',
    'I lived for two months in a fishing cottage in Aldeburgh. Every morning at low tide I walked the same length of beach with a single microphone and a broken Walkman. The songs grew out of those walks — the sound of shells under boots, gulls arguing, a foghorn three miles off. The piano was added later, in a room with no door.',
    'Recorded direct to a Nagra IV-S. Mixed in a converted dairy in Sussex. No editing tools were used to alter the source recordings beyond level matching.',
    'No generative tools were used. Mastering EQ and compression were applied conventionally.',
    true,
    now() - interval '3 days'
  ),
  (
    'aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '22222222-2222-2222-2222-222222222222',
    'orchards-in-october',
    'Orchards in October',
    'Linen, casein, eight panels.',
    'visual_art',
    'published',
    'I spent the autumn at my grandmother''s orchard in Michoacan, painting the same trees as their leaves changed. The series is meant to be read left to right, like a sentence about light.',
    'Casein mixed each morning. Three coats of rabbit-skin glue under each panel. Painted exclusively in the hour before sunset.',
    'No AI assistance.',
    true,
    now() - interval '14 days'
  ),
  (
    'aaaaaaa3-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '33333333-3333-3333-3333-333333333333',
    'the-knife-makers',
    'The Knife Makers',
    'A photographic record of seven knife-makers in southern Iceland.',
    'visual_art',
    'draft',
    null,
    null,
    null,
    false,
    null
  )
on conflict (id) do nothing;

-- Hero media (migration 0016) --------------------------------------------------
-- Attach the placeholder seed cover to `low-tide-songs` so the Channel
-- Stage at `/app/discover` renders the rounded screen end-to-end on a
-- fresh `supabase db reset`. The SVG ships in
-- `apps/web/public/seed/low-tide-songs/cover.svg`; an `apps/web/`
-- `next dev` server resolves the public path.
--
-- A ready upgrade path is documented in
-- `apps/web/public/seed/low-tide-songs/README.md`: drop in a
-- `loop.mp4` / `snippet.mp3` and flip these fields to activate the
-- video hero and audible snippet.
update public.works
set hero_media_url   = '/seed/low-tide-songs/cover.svg',
    hero_media_type  = 'image',
    hero_aspect      = 'square',
    hero_fit_mode    = 'cover',
    hero_poster_url  = '/seed/low-tide-songs/cover.svg'
where id = 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

-- Media assets cover (legacy `pickCover` source) -------------------------------
-- Mirrors the hero asset as a `public` image asset so the existing
-- `pickCover()` join in `packages/db/src/queries/works.ts` keeps
-- returning a `cover_media` entry. The Channel Stage's playback bar
-- thumbnail draws from `cover_media`; only the main rounded screen
-- reads `hero_media_url`. Keeping both populated lets the surfaces
-- evolve independently.
insert into public.media_assets (
  id, creator_id, work_id, asset_type, visibility,
  storage_provider, bucket, object_key, public_url,
  mime_type, width, height, alt_text, sort_order
) values
  (
    'dddddddd-1111-1111-1111-111111111111',
    '11111111-1111-1111-1111-111111111111',
    'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'image',
    'public',
    'local-public',
    'apps-web-public',
    'seed/low-tide-songs/cover.svg',
    '/seed/low-tide-songs/cover.svg',
    'image/svg+xml',
    1200,
    1200,
    'Low Tide Songs — placeholder cover (low coastal horizon, faint horizon flare)',
    0
  )
on conflict (id) do nothing;

-- Editions ---------------------------------------------------------------------
insert into public.editions (
  id, work_id, title, description, price_cents, currency,
  quantity_total, includes_download, is_active
) values
  (
    'bbbbbbb1-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'Digital album — Low Tide Songs',
    '24-bit FLAC + 320kbps MP3, plus a 12-page liner PDF with field notes.',
    1500,
    'usd',
    null,
    true,
    true
  ),
  (
    'bbbbbbb2-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'Archival print — panel III',
    'Hahnemühle Photo Rag 308gsm, signed and numbered. Edition of 30.',
    24000,
    'usd',
    30,
    false,
    true
  )
on conflict (id) do nothing;

-- Collections ------------------------------------------------------------------
insert into public.collections (
  id, slug, title, description, is_published
) values
  (
    'ccccccc1-cccc-cccc-cccc-cccccccccccc',
    'first-light',
    'First Light',
    'The opening curatorial set of Artistrí. Six works about places, hands, and slowness.',
    true
  ),
  (
    'ccccccc2-cccc-cccc-cccc-cccccccccccc',
    'made-with-the-hand',
    'Made with the Hand',
    'A growing collection of works whose process leaves a fingerprint.',
    true
  )
on conflict (id) do nothing;

-- Collection ↔ Work links ------------------------------------------------------
insert into public.collection_works (collection_id, work_id, sort_order) values
  ('ccccccc1-cccc-cccc-cccc-cccccccccccc', 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 0),
  ('ccccccc1-cccc-cccc-cccc-cccccccccccc', 'aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1),
  ('ccccccc2-cccc-cccc-cccc-cccccccccccc', 'aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 0)
on conflict do nothing;

-- Tags -------------------------------------------------------------------------
insert into public.work_tags (work_id, tag) values
  ('aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'ambient'),
  ('aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'field-recording'),
  ('aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'painting'),
  ('aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'casein')
on conflict do nothing;
