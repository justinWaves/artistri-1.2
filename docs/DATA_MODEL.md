# Data Model — Artistrí

The full schema lives across `[supabase/migrations/](../supabase/migrations/)`. This document is the prose companion: the lifecycles, the why, and the contracts that the SQL enforces.

> **Migrations applied (as of 2026-07-12):** `0001_initial_schema`,
> `0002_profiles_staff_identity_fields`,
> `0003_promote_founding_super_admins`,
> `0004_early_invite_requests` (+ `0005`–`0007` follow-ups),
> `0008_work_medium_food`, `0009_works_saved_count`,
> `0010_works_snippet_columns`, `0011_collected_works`,
> `0012_work_signals`, `0013_journeys`,
> `0014_profiles_credits_balance`,
> `0015_invite_list_search_indexes`, `0016_works_hero_media`,
> `0017_invite_codes`.

> **Operating the schema:** for how to add, push, and verify migrations against the cloud project — and how to fix the `PGRST205 "Could not find the table … in the schema cache"` error that often follows a successful push — see [`SUPABASE_MIGRATIONS.md`](./SUPABASE_MIGRATIONS.md).

## Enums


| Enum                  | Values                                                                                   |
| --------------------- | ---------------------------------------------------------------------------------------- |
| `user_role`           | `user`, `creator`, `admin`, `super_admin`                                                |
| `creator_status`      | `invited`, `onboarded`, `curated`, `identity_verified`, `suspended`                      |
| `work_medium`         | `music`, `visual_art`, `film`, `apparel`, `writing`, `sculpture`, `food`, `other`        |
| `work_status`         | `draft`, `submitted`, `approved`, `published`, `featured`, `archived`, `removed`         |
| `media_asset_type`    | `image`, `audio`, `video`, `document`, `archive`                                         |
| `media_visibility`    | `public`, `private`, `paid`                                                              |
| `verification_status` | `unverified`, `curated`, `identity_verified`, `authorship_verified`                      |
| `purchase_status`     | `pending`, `paid`, `refunded`, `disputed`, `failed`                                      |
| `work_signal_type`    | `viewed`, `dismissed`, `not_interested_artist`, `not_interested_type`                    |
| `journey_item_type`   | `video`, `image_text`, `text`                                                            |


`food` was added to `work_medium` in `0008` because Food is a launch
content vertical on the Channel (see
`docs/PRODUCT_DOCTRINE.md` § Content verticals). The mapping between
DB media and Channel verticals lives in
`packages/product-types/src/channel-filters.ts`
(`verticalToDbMedium`).


## Tables

### profiles

One row per `auth.users`. Stores role and display info. Provisioned automatically by the `on_auth_user_created` trigger; the first user matching `INITIAL_ADMIN_EMAIL` is promoted to `super_admin`.

**`credits_balance`** (`0014`) — integer, default 0, non-negative.
Visual scaffold for the future credits wallet (powers the
`CreditsChip` in `AppTopBar`). Read-only from the `/app` surface
during private beta; no debits occur on Collect. Admins seed test
balances directly.

### creators

A creator is *one step removed from a profile* on purpose. A profile is "you signed up." A creator is "we invited and curated you." This separation lets us model dual-account creators, account transfers, and unlinked invite flows cleanly.

### works

The product object. The `(creator_id, slug)` uniqueness rule means slugs are scoped to a creator — `mara-okafor/low-tide-songs` is independent from any other `low-tide-songs` slug.

**Channel-related columns (`0009`, `0010`):**

| Column                  | Type      | Notes                                                                          |
| ----------------------- | --------- | ------------------------------------------------------------------------------ |
| `saved_count`           | `integer` | Denormalized count of `saved_works` rows. Maintained by trigger. Powers Channel "Popular" sort. Non-negative by check constraint. |
| `snippet_url`           | `text?`   | Public URL of a free preview audio clip. Music-only.                           |
| `snippet_start_seconds` | `int?`    | Start offset into the snippet. ≥ 0.                                            |
| `snippet_end_seconds`   | `int?`    | End offset. Must be > start and ≤ start + 90s (constraint `works_snippet_range_check`). |

The `saved_count` trigger (`saved_works_sync_saved_count`) is
`SECURITY DEFINER` because callers can write to `saved_works` but
must not directly mutate `works.saved_count`. A one-time backfill
runs at migration time.

**Channel hero-media columns (`0016`):** one adaptive hero asset
per work, sized so `<ChannelScreen>` can render it on portrait
mobile and landscape desktop without forcing creators to upload a
separate asset per surface. Backed by three new enums —
`work_hero_media_type` (`image`, `video`), `work_hero_aspect`
(`portrait`, `square`, `landscape`, `unknown`), and
`work_hero_fit_mode` (`contain`, `cover`).

| Column            | Type                     | Notes                                                                                                                  |
| ----------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `hero_media_url`  | `text?`                  | Primary hero asset URL (image **or** video). Null = legacy work; UI falls back to first public cover via `pickCover()`. |
| `hero_media_type` | `work_hero_media_type?`  | `image` vs `video`. **Required when `hero_media_url` is set** (constraint `works_hero_media_type_required`) so the renderer never guesses `<img>` vs `<video>`. |
| `hero_aspect`     | `work_hero_aspect`       | Default `unknown`. Drives the render strategy — portrait video letterboxes on desktop behind an ambient blurred backdrop; square art centers on mobile. |
| `hero_fit_mode`   | `work_hero_fit_mode`     | Default `cover`. `cover` = edge-to-edge (music canvases, film clips); `contain` = never-crop (paintings, photography, object art). |
| `hero_poster_url` | `text?`                  | Optional `<video poster>` + still-frame fallback for off-screen neighbour works (autoplay paused on neighbours).        |

Deliberately **not** in `0016` (deferred): multiple renditions /
blurhash, focal-point coordinates, lifting hero into `media_assets`
via a `works.hero_asset_id` FK, and audio hero (the `snippet_*`
columns from `0010` stay orthogonal). The migration is additive
and re-runnable; existing works keep rendering through `pickCover()`
until republished with hero metadata.

### media_assets

Pointers into Cloudflare R2 / Stream. We keep `object_key`, `mime_type`, dimensions, and visibility here, but never the bytes themselves. `public_url` is set after a successful upload + (optional) post-upload validation.

### work_tags

Light folksonomy. No predefined vocabulary; admins can normalize via direct edits. Tags are lowercased, hyphenated.

### collections, collection_works

Editorial sets. Collections do not have an owner beyond `created_by` (admin). The home page pulls from published collections.

### editions

A purchasable bundle attached to a work. One work can have multiple editions (digital, signed print, special edition, etc.). `is_active = false` until the creator + admin both agree the edition is ready to sell.

### purchases

One row per Stripe Checkout session. Created by the server with `status='pending'`; flipped to `paid` only by the webhook. Carries the Stripe IDs needed to reconcile.

### entitlements

The "you bought this, you may download X times" record. Created by the webhook after a successful purchase. Decremented by the signed-download endpoint.

### follows, saved_works

User-side state. Both have unique constraints to make follow-toggle idempotent. `saved_works` toggles are mirrored into `works.saved_count` by trigger (see `works` above).

### collected_works (`0011`)

Distinct from `saved_works`. **Save** is "I want to remember this" (free, lightweight bookmark). **Collect** is "I want to own / support / unlock this" (uses credits in the future; free during private beta). One row per `(profile_id, work_id)` unique constraint; `credit_cost` is recorded for future reconciliation but no balance is debited yet (see `profiles.credits_balance`). RLS mirrors `saved_works`: a profile reads + writes its own collected rows; admins see everything; collectors never see other libraries.

### work_signals (`0012`)

Append-only behavioral signal log on `(profile_id, work_id)`. Drives the Channel suppression rules and the future `Settings → Taste signals` audit surface. Types:

- `viewed` — analytics-lite, allowed to repeat.
- `dismissed` — "not interested in *this work*".
- `not_interested_artist` — hide everything by this creator.
- `not_interested_type` — hide everything in this content vertical.

Suppression signals are unique per `(profile, work, type)` via partial unique indexes; `viewed` may repeat. Deliberately kept in **one** append-only table per PM's recommendation: future signals (likes, replays, shares) can land here without N more migrations. Per `PRODUCT_DOCTRINE.md` § Anti-patterns, suppression must be intentional — `not_interested_*` signals are written only via the explicit `…` menu in the Work Viewer, never a swipe gesture.

### journeys, journey_items (`0013`)

A Journey is the "process attached to the work" surface — the horizontal strip inside the Work Viewer. One Journey per Work (unique on `journeys.work_id`). Each Journey has an ordered list of `journey_items`.

Item types:

| `journey_item_type` | Payload shape (validated at the application layer)                  |
| ------------------- | ------------------------------------------------------------------- |
| `video`             | `{ stream_url, poster_url?, duration_seconds?, caption? }`          |
| `image_text`        | `{ image_url, alt_text?, caption?, headline? }`                     |
| `text`              | `{ body, headline? }`                                               |

RLS pattern: items inherit visibility from the parent journey, which inherits from the parent work. A journey is publicly readable iff its work is `published`/`featured` **and** the journey is `is_public = true`. Creators can read + edit their own non-public journeys for authoring. Admin override stays.

### audit_logs

Free-form ledger of meaningful admin and webhook actions. Read-only outside of admins.

### reports

Trust & safety. Anyone can submit a report (RLS allows authenticated insert with their own profile id); only admins read the global queue.

## Lifecycles

### Creator lifecycle

```
invited → onboarded → curated → identity_verified
                    ↓
                suspended (any time, by admin)
```

- `invited`: row created by admin, no profile linked yet (tracked via `invite_code`).
- `onboarded`: creator linked their profile, set slug + bio + social handles.
- `curated`: admin approved the creator. They can now appear in public listings and submit works.
- `identity_verified` / `authorship_verified` (independent `verification_status` field): trust signals shown as badges.
- `suspended`: hard stop. Their works become invisible via RLS + admin moderation.

### Work lifecycle

```
draft → submitted → approved → published → featured
                                      ↓
                                  archived → removed
```

- `draft`: only the owning creator and admins can read it.
- `submitted`: locked from creator edits, queued for admin review.
- `approved`: admin accepted, creator can publish (or admin publishes for them).
- `published`: visible to everyone.
- `featured`: also published, but rendered larger on home/discover.
- `archived`: hidden from listings but preserved.
- `removed`: tombstoned (rights issue, takedown, etc.). Still in DB for audit.

### Purchase lifecycle

```
pending → paid → (refunded | disputed) → failed*
```

State transitions:

1. Server creates `purchases` row with `status='pending'` and a Stripe Checkout session id.
2. Stripe webhook (`checkout.session.completed`) flips → `paid` and inserts an `entitlements` row.
3. `charge.refunded` → `refunded`. The matching entitlement is revoked (download_limit set to 0).
4. `charge.dispute.created` → `disputed`.
5. `failed` if Stripe never confirms or the user abandoned checkout (cleaned up by a daily job — TODO).

### Entitlement lifecycle

- Created at the moment of `purchases.status='paid'`.
- Each successful signed-download increments `download_count`.
- The signed-download endpoint refuses if `download_count >= download_limit` or `expires_at < now()`.

### Save vs. Collect (Channel)

The Channel surface introduces a two-verb relationship between a collector and a work — see `PRODUCT_DOCTRINE.md` § Save vs. Collect.

```
View       → work_signals (signal_type='viewed')
Save       → saved_works  (free, private bookmark; increments works.saved_count)
Collect    → collected_works (records credit_cost; free during private beta)
Dismiss    → work_signals (signal_type='dismissed')
Suppress artist → work_signals (signal_type='not_interested_artist')
Suppress type   → work_signals (signal_type='not_interested_type')
```

The Channel query filters out works that the current profile has a `not_interested_artist` or `not_interested_type` signal against. Collects are sticky (no decrement table) — un-collecting is `delete` on the row.

### Journey lifecycle

```
draft (is_public=false) → published (is_public=true)
```

Visibility resolves at read time via the RLS chain `journey_items → journeys → works`. A creator can edit their own draft journeys; the public sees only `is_public` journeys whose parent work is `published` or `featured`.

## RLS summary


| Table             | Public            | Auth profile      | Creator (own data)    | Admin |
| ----------------- | ----------------- | ----------------- | --------------------- | ----- |
| profiles          | —                 | self              | self                  | all   |
| creators          | curated+          | curated+          | self + curated+       | all   |
| works             | published+        | published+        | own (any status)      | all   |
| media_assets      | public visibility | public visibility | own                   | all   |
| editions          | active            | active            | own works             | all   |
| purchases         | —                 | own               | own works (read)      | all   |
| entitlements     | —                 | own               | —                     | all   |
| collections       | published         | published         | published             | all   |
| saved_works       | —                 | self              | —                     | all   |
| collected_works   | —                 | self              | —                     | all   |
| work_signals      | —                 | self              | —                     | all   |
| journeys          | public + parent published+ | public + parent published+ | own works (any state) | all |
| journey_items     | inherits journey  | inherits journey  | own works             | all   |
| audit_logs        | —                 | —                 | —                     | read  |
| reports           | —                 | own               | —                     | all   |


See the migration for the exact policy expressions.

## Indexes

Core indexes are created with the schema. Notable ones:

- `creators.slug` — public profile resolution
- `works.published_at` — landing / discovery feeds
- `works.creator_id`, `works.status`, `works.medium` — creator dashboards + filters
- `works.saved_count desc, published_at desc` — Channel "Popular" sort (`0009`)
- `media_assets.work_id` — work page hydration
- `purchases.buyer_profile_id` — buyer history
- `entitlements.profile_id` — download checks
- `collections.slug`, `collections.is_published` — public collection routes
- `collected_works (profile_id, collected_at desc)` — collector library reads (`0011`)
- `collected_works (work_id)` — reverse lookup ("who collected this?")
- `work_signals (profile_id, signal_type, created_at desc)` — Channel suppression filtering (`0012`)
- `work_signals (work_id, signal_type)` — reverse lookup for analytics
- Partial unique indexes on `work_signals` per suppression `signal_type`
- `journey_items (journey_id, position asc)` — Journey strip rendering (`0013`)
- `early_invite_requests` GIN trigram index across `(name, email_normalized, coalesce(phone,''))` — makes the admin Invite List `ilike '%…%'` search index-scannable at million-row scale via `pg_trgm` (`0015`)
- `early_invite_requests (created_at desc, id desc)` — canonical Invite List ordering with a stable tiebreaker; foundation for future keyset/cursor pagination (`0015`)
- `early_invite_requests.invite_code` (+ issued/redeemed/revoked timestamps) — per-row, email-bound, single-use codes for invite-gated onboarding (`0017`). Unique when non-null. Admin **Send invite** mints; redemption (WS3) validates email match + unredeemed + not revoked.

### Admin Invite List summary RPCs (`0015`)

Two `security definer`, `is_admin()`-gated functions replace the
old per-chip `COUNT(*)` fan-out on the admin Invite List header:

- `admin_get_invite_list_summary()` — returns total, unconverted,
  per-status, and per-account-type counts in a single table scan
  using `FILTER` aggregates (replaces 11 separate round-trips).
- `admin_get_invite_list_estimated_total()` — reads the planner's
  `pg_class.reltuples` estimate in O(1) for the "≈12,400 total"
  header caption once the table outgrows the exact-count threshold
  (unfiltered views only; filtered views still get exact counts).

## Updated-at triggers

Every mutable table has a `before update` trigger calling `public.set_updated_at()` so `updated_at` stays honest without app-level care. `journeys` and `journey_items` were added to this pattern in `0013`.