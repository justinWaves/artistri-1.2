# Environment — Artistrí

Every environment variable consumed by Artistrí, where it's used, and whether it's safe to expose to the browser. Copy `.env.example` to `.env.local` (web) or `.env` (root) and fill in values per environment.

## Project naming

Use ASCII-safe identifiers across every external service so deployment and tooling stay portable. The brand `Artistrí` is for product copy only.


| Surface                          | Value                                                                                                                                                    |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vercel project name              | `artistri-web`                                                                                                                                           |
| Vercel root directory            | `apps/web`                                                                                                                                               |
| Vercel framework preset          | Next.js                                                                                                                                                  |
| Vercel install command           | `pnpm install`                                                                                                                                           |
| Vercel build command             | `next build` *(runs from `apps/web/`; do **not** use `pnpm build --filter=web` because `--filter` is a Turborepo flag valid only at the workspace root)* |
| Vercel output directory          | (default — leave blank)                                                                                                                                  |
| GitHub repo (private, personal)  | `artistri`                                                                                                                                               |
| Supabase project (suggested)     | `artistri-mvp`                                                                                                                                           |
| Cloudflare R2 bucket (suggested) | `artistri-media-dev` (and `artistri-media-prod` later)                                                                                                   |


## Layout

- `.env.example` — committed, no secrets.
- `apps/web/.env.local` — local dev for the web app. Picked up automatically by Next.js.
- Vercel project env — production + preview values for the web app.
- `INITIAL_ADMIN_EMAIL` is only meaningful at first-boot; set it before the first user signs up.

## Variables

### App


| Var                     | Public? | Used in                                         | Notes                            |
| ----------------------- | ------- | ----------------------------------------------- | -------------------------------- |
| `NEXT_PUBLIC_APP_URL`   | ✅       | OG metadata, redirect URLs, Stripe `return_url` | Default `http://localhost:3000`. |
| `NEXT_PUBLIC_SITE_NAME` | ✅       | Footer, og titles                               | Default `Artistrí`.              |


### Supabase


| Var                             | Public? | Used in                                 | Notes                                     |
| ------------------------------- | ------- | --------------------------------------- | ----------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | ✅       | `@artistri/db` browser + server clients | Required for auth.                        |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅       | Same                                    | RLS makes this safe to ship.              |
| `SUPABASE_SERVICE_ROLE_KEY`     | ❌       | `getSupabaseServiceRole()` only         | NEVER expose. Used only in webhooks/cron. |

> Pushing schema changes to the cloud project is a separate workflow from the env vars above. See [`SUPABASE_MIGRATIONS.md`](./SUPABASE_MIGRATIONS.md) for the `supabase db push` flow and the `PGRST205` schema-cache fix.


### Cloudflare R2 (object storage)


| Var                               | Public? | Used in                           | Notes                                                                                                                                                                                                                                                   |
| --------------------------------- | ------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CLOUDFLARE_ACCOUNT_ID`           | ❌       | `@artistri/media/r2`              | Used to build the R2 endpoint URL.                                                                                                                                                                                                                      |
| `CLOUDFLARE_R2_ACCESS_KEY_ID`     | ❌       | Same                              | Server-only.                                                                                                                                                                                                                                            |
| `CLOUDFLARE_R2_SECRET_ACCESS_KEY` | ❌       | Same                              | Server-only.                                                                                                                                                                                                                                            |
| `CLOUDFLARE_R2_BUCKET_MEDIA`      | ❌       | Upload intents + signed downloads | Single MVP bucket. Dev = `artistri-media-dev`.                                                                                                                                                                                                          |
| `CLOUDFLARE_R2_PUBLIC_BASE_URL`   | ❌       | `buildPublicUrl()`                | **Optional.** Only set this once you front the bucket with a Cloudflare-mapped domain (or enable the `r2.dev` subdomain). All MVP downloads go through signed URLs, so leaving this blank is fine until you want public unsigned URLs for cover images. |


### Cloudflare Stream (process video, Phase 2+)


| Var                            | Public? | Used in                   | Notes                  |
| ------------------------------ | ------- | ------------------------- | ---------------------- |
| `CLOUDFLARE_STREAM_ACCOUNT_ID` | ❌       | Future video upload route | Optional in Phase 0/1. |
| `CLOUDFLARE_STREAM_API_TOKEN`  | ❌       | Same                      | Optional in Phase 0/1. |


### Stripe (commerce, Phase 2+)


| Var                                  | Public? | Used in                         | Notes                      |
| ------------------------------------ | ------- | ------------------------------- | -------------------------- |
| `STRIPE_SECRET_KEY`                  | ❌       | `/api/stripe/checkout`, webhook | Server-only.               |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | ✅       | `@stripe/stripe-js` (if needed) | Optional until Phase 2.    |
| `STRIPE_WEBHOOK_SECRET`              | ❌       | Webhook signature verification  | Different per environment. |


### PostHog


| Var                        | Public? | Used in                | Notes                          |
| -------------------------- | ------- | ---------------------- | ------------------------------ |
| `NEXT_PUBLIC_POSTHOG_KEY`  | ✅       | Analytics adapter init | Optional until you instrument. |
| `NEXT_PUBLIC_POSTHOG_HOST` | ✅       | Same                   | EU vs US instance.             |


### Admin


| Var                   | Public? | Used in                     | Notes                                                                                                                            |
| --------------------- | ------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `INITIAL_ADMIN_EMAIL` | ❌       | `handle_new_user()` trigger | Set in Postgres via `alter database … set artistri.initial_admin_email = '…'` so the first matching email becomes `super_admin`. |


## Local-dev quickstart

```bash
cp .env.example apps/web/.env.local

# Boot Supabase locally
supabase start
supabase db reset
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f supabase/seed.sql

# Paste the local SUPABASE_URL + anon key + service role into apps/web/.env.local
# (R2/Stripe/PostHog can stay blank for the marketing + creator UI to render.)

pnpm install
pnpm dev:web
```

## Vercel deployment notes

- Add every non-public variable as `Production` + `Preview`.
- Add `NEXT_PUBLIC_APP_URL` as `https://www.artistri.example` for production, and let Vercel inject `${VERCEL_URL}` for previews.
- `STRIPE_WEBHOOK_SECRET` differs between Stripe dashboards and the local `stripe listen` command. Use `stripe listen --forward-to localhost:3000/api/stripe/webhook` for development.

