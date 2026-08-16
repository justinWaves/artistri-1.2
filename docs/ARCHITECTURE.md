# Architecture — Artistrí

## Planes

We separate the system into four cooperating planes, each owned by a single vendor where possible. This keeps responsibility boundaries crisp, lets us swap one plane without rewriting the others, and avoids accidentally putting heavy media on the wrong path.


| Plane                       | Vendor         | Responsibility                                                 |
| --------------------------- | -------------- | -------------------------------------------------------------- |
| Web / app hosting           | **Vercel**     | Next.js App Router web app, Edge functions, ISR.               |
| Auth / database / control   | **Supabase**   | Postgres (RLS), Auth, RPC, generated types.                    |
| Media / security / delivery | **Cloudflare** | R2 (object storage), Stream (process video later), CDN/WAF.    |
| Commerce                    | **Stripe**     | Checkout sessions, payments, webhooks, future Connect payouts. |


### Vercel — web/app hosting

- Hosts `apps/web` (Next.js 15, App Router).
- Server Components by default; Client Components for interactive bits.
- Edge runtime for low-latency reads of public surfaces (discovery, work pages).
- ISR / segment caching for landing and collection pages.

### Supabase — auth, database, control plane

- Postgres is the source of truth for **metadata only**: profiles, creators, works, editions, purchases, entitlements.
- All tables are RLS-enabled. The database is the actual security boundary; client and server code are advisory.
- Auth issues sessions stored as cookies; `@supabase/ssr` bridges them into Next.js.
- `database.types.ts` is generated from the live schema and committed.

### Cloudflare — media plane

- **R2** stores the actual bytes (audio, images, downloadables). Never store originals in Supabase Storage long-term.
- **Stream** will host process video clips. Direct video upload is gated to Stream — `MAX_UPLOAD_BYTES_BY_TYPE.video = 0` in `@artistri/media` deliberately routes video through Stream.
- Cloudflare also fronts public assets via a CDN domain configured by `CLOUDFLARE_R2_PUBLIC_BASE_URL`.

### Stripe — commerce plane

- Stripe Checkout for first-purchase flow (digital editions, prints).
- Webhook (`/api/stripe/webhook`) is the only place that flips `purchases.status` → `paid` and creates `entitlements`.
- Future: Stripe Connect for creator payouts.

## Boundaries we never cross

- **Vercel never proxies large media.** All audio/image bytes go directly browser ↔ R2 via signed URLs.
- **Supabase never stores originals.** Only metadata + small avatars (and even those will move to R2 in Phase 1).
- **Client code never holds the service-role key.** That key lives only in server-only modules (`lib/supabase/server.ts`).
- `**/api/media/upload-intent` and `/api/media/signed-download` are the only pathways into the media plane.** They both validate via Zod schemas in `@artistri/schemas`.

## Direct-to-R2 upload strategy

```
Browser ──(POST upload-intent)──► /api/media/upload-intent
                                    │
                                    ▼
                          Server creates media_assets row,
                          calls @artistri/media.createUploadIntent,
                          returns signed PUT URL.
Browser ──(PUT object bytes)──► R2 (https://<account>.r2.cloudflarestorage.com/...)
                                    │
                                    ▼
                          (TODO) post-upload worker validates mime,
                          flips visibility / public_url.
```

## Signed download strategy

```
Browser ──(POST signed-download)──► /api/media/signed-download
                                      │
                                      ▼
                             Server checks entitlement,
                             increments download_count,
                             calls @artistri/media.createSignedDownloadUrl,
                             returns short-lived URL.
Browser ──(GET download URL)──► R2 (5-minute TTL)
```

## Auth & permissions

- Authn lives in Supabase. `@artistri/auth` only contains pure permission helpers.
- Every server-side query honors RLS by default. The service-role client is reserved for webhooks and admin tooling.
- `getAuthContext()` (in `apps/web/lib/auth/session.ts`) is the single source for "who is making this request?" on the web app.

## Mobile app future strategy

- `apps/mobile` is an Expo Router shell today. It imports `@artistri/schemas` and `@artistri/types` to prove the monorepo wiring works.
- Phase 4 turns this into a *creator companion*: process video capture, draft notes, push notifications. Consumers stay on the web for the foreseeable future.
- The mobile app talks to the same Supabase project and the same `/api/`* routes as the web. No duplicate backend.

## Repo

```
artistri/
  apps/
    web/        # Next.js 15 App Router
    mobile/     # Expo Router shell (Phase 4 product)
    storybook/  # Design-system Storybook (packages/ui canon)
  packages/
    api/             # client/server HTTP helpers
    auth/            # role/permission helpers
    db/              # Supabase clients + queries
    schemas/         # Zod schemas (current DB shapes)
    types/           # Inferred domain types + view models
    product-types/   # Forward-looking product object types + content verticals
    ui/              # Shared UI primitives (Button, Card, ContentVerticalTag, …)
    analytics/       # event taxonomy + adapter contract
    media/           # R2 helpers + upload/download intents
    design-tokens/   # colors, typography, spacing tokens
    config/          # shared eslint/typescript/prettier presets
  supabase/          # SQL migrations + seed
  docs/              # PRODUCT(_DOCTRINE/_ARCHITECTURE), DESIGN_SYSTEM, DATA_MODEL,
                     # ROADMAP, ACCOUNT_TYPES, BRAND, ENVIRONMENT, + ops runbooks
```

## What's intentionally absent in MVP

- A recommendation engine. Curation is the product.
- A self-serve creator signup. Invite-only is a feature.
- Real-time / sockets. Page reloads are fine for the editorial feel.
- A dedicated CMS. The admin portal is the CMS.

