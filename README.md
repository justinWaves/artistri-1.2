<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/brand/artistri-wordmark-wht.svg">
    <source media="(prefers-color-scheme: light)" srcset="apps/web/public/brand/artistri-wordmark-blk.svg">
    <img alt="Artistrí" src="apps/web/public/brand/artistri-wordmark-blk.svg" width="320">
  </picture>
</p>

<p align="center"><strong>Human-made culture, collected.</strong></p>

<p align="center">
  A premium creator platform for human-made culture — a relationship layer connecting creators, collectors, fans, curators, and venues through releases, Journeys, libraries, credits, downloads, and real-world experiences.
</p>

<p align="center">
  <a href="docs/PRODUCT_DOCTRINE.md"><img alt="Product Doctrine" src="https://img.shields.io/badge/product-doctrine-0a090d?style=flat-square"></a>
  <a href="docs/ROADMAP.md"><img alt="Roadmap" src="https://img.shields.io/badge/roadmap-M4.5-0a090d?style=flat-square"></a>
</p>

---

This repository is the entire platform: a Next.js web app, an Expo mobile shell, a Storybook design-system app, a typed Supabase schema, and the shared TypeScript packages that hold them together.

> New pages must use `packages/ui` and `packages/design-tokens` for shared component styling — there's no separate brand/design-system doc prescribing what those look like.

---

## New here? Start with this guide

This walks a non-technical founder through everything needed to get a working copy of Artistrí running on your own computer, and then live on the internet under your own accounts. No coding experience required — follow the steps in order and copy/paste the commands exactly as written.

**The big picture — this app is three pieces, in three different places:**

| Piece | What it is | Where it lives |
| --- | --- | --- |
| The code | Everything that makes the app look and work the way it does | This GitHub repository |
| The database | Every creator, work, invite, and account — the actual data | Your own [Supabase](https://supabase.com) project |
| The live website | The public URL people actually visit | Your own [Vercel](https://vercel.com) account |

You'll create your own free Supabase project and your own free Vercel account below — nothing here depends on anyone else's accounts or access.

### What you'll need before you start

- A Mac, Windows, or Linux computer.
- A free [GitHub](https://github.com) account (you already have access to this repo).
- A free [Supabase](https://supabase.com) account — hosts the database.
- A free [Vercel](https://vercel.com) account — hosts the live website.
- **A terminal.** Every computer has a built-in app for typing commands — on a Mac it's called *Terminal* (⌘+Space, then type "Terminal"). Every command below gets typed into it, one line at a time, followed by Enter.

### Step 1 — Install the two tools this project needs

The code is written in a language called Node.js, and the project uses a tool called `pnpm` to install and organize the code libraries it depends on.

1. Install **Node.js** (version 20 or newer) — download the installer from [nodejs.org](https://nodejs.org), or on a Mac with [Homebrew](https://brew.sh):
   ```bash
   brew install node
   ```
2. Turn on **pnpm** (it ships with Node, just needs enabling):
   ```bash
   corepack enable
   ```
   If that doesn't work, run `npm install -g pnpm` instead.
3. Confirm both installed:
   ```bash
   node -v   # should print v20 or higher
   pnpm -v   # should print a version number
   ```

### Step 2 — Get the code onto your computer

```bash
git clone https://github.com/justinWaves/artistri-1.2.git
cd artistri-1.2
pnpm install
```

`pnpm install` downloads every code library the project depends on — it can take a couple of minutes the first time.

> Don't keep this folder inside Dropbox, iCloud Drive, Google Drive, or any other syncing folder — it generates a lot of temporary files that sync tools handle badly. A plain folder like `~/Documents/artistri-1.2` is fine.

### Step 3 — Create your own database (Supabase)

[Supabase](https://supabase.com) is a hosted database with built-in user login — it's where every creator, work, and invite request actually lives.

1. Sign up at [supabase.com](https://supabase.com) (the free tier is enough to start).
2. Click **New Project**. Give it a name (e.g. `artistri`), pick a region close to your users, and set a database password — **save this password somewhere safe**.
3. Wait about two minutes while Supabase provisions the project.
4. Once it's ready, go to **Project Settings → API**. You'll need three values from this page in Step 5:
   - **Project URL**
   - **anon / public key**
   - **service_role key** (click "Reveal" — this is a master key with full database access. Never share it, never put it in code that runs in a browser, never commit it to GitHub.)

### Step 4 — Load the database structure into your new project

The full database structure (every table, column, permission rule) is defined as code in `supabase/migrations/`. You need to apply it to the empty project you just created.

1. Install the Supabase command-line tool:
   ```bash
   brew install supabase/tap/supabase
   ```
   (No Homebrew? See [other install options](https://supabase.com/docs/guides/cli/getting-started).)
2. Log in (opens your browser):
   ```bash
   supabase login
   ```
3. From the `artistri-1.2` folder, link it to your new project:
   ```bash
   supabase link --project-ref YOUR_PROJECT_REF
   ```
   `YOUR_PROJECT_REF` is the short code in your Project URL — if the URL is `https://abcdefgh.supabase.co`, the ref is `abcdefgh`.
4. Apply the database structure:
   ```bash
   supabase db push
   ```
   Type `y` if it asks for confirmation. This creates every table the app needs.

### Step 5 — Tell the code where your database is

The app reads private configuration — URLs, passwords, API keys — from a file that never gets uploaded to GitHub, called an **environment file**. This keeps secrets out of the code.

1. Copy the template:
   ```bash
   cp .env.example apps/web/.env.local
   ```
2. Open `apps/web/.env.local` in any text editor (TextEdit, Notepad, VS Code — anything works) and paste in the three values from Step 3:
   ```
   NEXT_PUBLIC_SUPABASE_URL=<your Project URL>
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your anon/public key>
   SUPABASE_SERVICE_ROLE_KEY=<your service_role key>
   ```
3. Leave everything else in the file blank for now. The app runs fine without Stripe/Cloudflare/PostHog configured — you'll only need those once you're ready to accept payments, handle file uploads, or track analytics. Full list in [`docs/ENVIRONMENT.md`](docs/ENVIRONMENT.md).

### Step 6 — Run it on your own computer

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). If you see the Artistrí sign-in page, everything above worked.

### Step 7 — Create your admin login

This lets you sign in at `/admin` to manage the platform.

```bash
cp scripts/admins.example.json scripts/admins.json
```

Open `scripts/admins.json` and fill in your email and a strong, unique password (this file is never uploaded to GitHub — it's gitignored on purpose). Then:

```bash
pnpm seed:admins --dry-run   # preview only, changes nothing
pnpm seed:admins             # actually creates the account
```

Go to `http://localhost:3000/admin/sign-in` and log in. Afterward, delete `scripts/admins.json` or move it somewhere private (a password manager) — don't leave real passwords sitting in a plain file. Full credential-hygiene rules in [Provisioning admins](#provisioning-admins) below.

### Step 8 — Put it live on the internet (your own Vercel)

[Vercel](https://vercel.com) hosts the public website and rebuilds it automatically whenever new code is pushed.

1. Sign up at [vercel.com](https://vercel.com) — "Continue with GitHub" is the easiest option, it links your accounts automatically.
2. Click **Add New… → Project** and import this GitHub repository.
3. When configuring the project:
   - **Root Directory:** `apps/web` (important — the app doesn't live at the top of the repo)
   - **Framework Preset:** Next.js (auto-detected)
   - Leave the Build / Install / Output commands on their defaults.
4. Before clicking Deploy, open **Environment Variables** and add the same values from your `apps/web/.env.local` file (Step 5), for both **Production** and **Preview**. This is the step people forget most, and the site will error without it.
5. Click **Deploy**. After a minute or two you'll get a live `.vercel.app` URL.

> **One thing specific to this repo:** `apps/web/vercel.json` currently turns *off* Vercel's automatic "redeploy whenever new code is pushed" behavior. That was a workaround for a past conflict between Vercel and AI coding tools in this repo's old commit history. This handoff copy has a brand-new, clean history, so it's safe to turn automatic deploys back on — open `apps/web/vercel.json` and either delete it or change `deploymentEnabled` to `true`. If you skip this, your first deploy from step 5 above still works fine; you'd just need to trigger future redeploys manually from the Vercel dashboard instead of them happening automatically on push.

### You're done

- The code, running on your own computer, connected to your own database.
- An admin account you can sign into.
- A live public URL on your own Vercel account.

### If something breaks, or you bring on an engineer

The rest of this README is more technical reference material. The most useful next stops:

- [`docs/ENVIRONMENT.md`](docs/ENVIRONMENT.md) — every environment variable, explained
- [`docs/SUPABASE_MIGRATIONS.md`](docs/SUPABASE_MIGRATIONS.md) — what to do when the database structure changes later
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) and [`docs/VERCEL_DEPLOY_RUNBOOK.md`](docs/VERCEL_DEPLOY_RUNBOOK.md) — deeper deploy detail and troubleshooting

---

## Status

The MVP foundation is **deployed and serving real database content in production**, and the public surfaces have been hardened for early-beta traffic.

| Capability | Status |
| --- | --- |
| Root auth gateway (`/`) | Live — dark-first, light = warm gallery paper |
| Private-beta intake (`/invite`) | **Live, capturing real leads** — Zod-validated, rate-limited, source-attributed |
| Account selector (`/signup`) | Live — cinematic mode selector, sticky mobile CTA |
| Legal pages (`/terms`, `/privacy`) | Live — consent versioning recorded on every invite |
| Marketing pages (`/welcome`, `/about`, `/apply`) | Live |
| Public discovery feed (`/discover`) | Live, DB-backed |
| Creator profile pages (`/creators/[slug]`) | Live, DB-backed |
| Work detail pages (`/works/[creator]/[work]`) | Live, DB-backed |
| Curated collections (`/collections/[slug]`) | Live, DB-backed |
| Auth + role-based access | Wired (visitor → creator → curator → admin) |
| Admin invite list + staff console | **Live** — filters, modal-confirmed delete, sticky actions column |
| Cloudflare R2 media plane | Provisioned, signed-URL helpers ready |
| Media upload UI | **Pending** (creator portal task) |
| Stripe commerce | **Pending** (no live editions yet) |
| Cloudflare Stream (video) | **Deferred** (audio first) |
| Mobile app screens | **Deferred** (shell only — Phase 4) |

`/api/health` reports the live state of all infrastructure planes.

### Security posture (early-beta)

- Baseline security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`) applied to every route — see `apps/web/next.config.ts`.
- `/invite` is gated by a soft in-memory sliding-window rate limit (5 / IP / 60s) before Zod parsing.
- Honeypot field is silent — bot submissions return `success` so the trap is indistinguishable from a real submission.
- Client IP is captured server-side (`x-vercel-forwarded-for` → `x-real-ip` → `x-forwarded-for`) for audit only, masked in every log line.
- Consent timestamps and legal-doc versions (`consent_contact_at`, `consent_sms_at`, `terms_version`, `privacy_version`) are written to the row on every submission.

---

## Identifiers

| | |
| --- | --- |
| Public brand | **Artistrí** |
| Repo slug | `artistri` |
| Package scope | `@artistri/*` |
| GitHub repo | `justinWaves/artistri-1.2` (private) |
| Vercel project | `artistri-web` *(suggested name — see below)* |
| Supabase project | `artistri-mvp` *(suggested name — see below)* |
| Cloudflare R2 bucket | `artistri-media-dev` |

ASCII-safe identifiers (`artistri`, `@artistri/*`) are used everywhere technical. The accented brand `Artistrí` is reserved for product-facing copy.

> The Vercel project and Supabase project names above are naming *conventions* carried over from the original build, not shared live infrastructure — anyone standing this repo up fresh (see the founder's guide above) creates their own Supabase project and Vercel project under their own accounts, and can name them anything. Using the same names just keeps things consistent if you ever compare notes against the docs.

---

## Stack

- **pnpm + Turborepo** monorepo
- **TypeScript** everywhere, no untyped blobs
- **Next.js 15** (App Router, React Server Components, typed routes)
- **Tailwind CSS** with design tokens, shadcn-ready
- **Supabase** — Postgres + Auth + Row Level Security
- **Cloudflare R2** for media (S3-compatible); Stream when video lands
- **Stripe** Checkout + webhooks
- **Zod** as the source of truth; **React Hook Form** for forms
- **TanStack Query** for client async state
- **PostHog**-ready analytics adapter (vendor-swappable)
- **Expo Router** for the eventual mobile creator companion
- **next-themes** — dark-first default with three-state Light / System / Dark toggle

---

## Repo layout

```
artistri/
├── apps/
│   ├── web/                Next.js 15 — marketing, public, creator, admin, invite intake, legal
│   ├── mobile/             Expo Router shell — Phase 4
│   └── storybook/          Vite-based Storybook — canonical design system surface
├── packages/
│   ├── analytics/          Event taxonomy + adapter contract
│   ├── api/                HTTP client + server helpers
│   ├── auth/               Role + permission helpers (pure)
│   ├── config/             ESLint + TS + Prettier presets
│   ├── db/                 Supabase clients + typed queries
│   ├── design-tokens/      Canonical color / typography / radius / shadow / motion / gradient tokens
│   ├── media/              R2 helpers (upload-intent, signed-download)
│   ├── product-types/      Forward-looking canonical product objects (Account, Work, Journey, Commerce, Venue)
│   ├── schemas/            Zod schemas (source of truth, current DB shape)
│   ├── types/              Inferred domain types + view models
│   └── ui/                 Shared UI primitives (Button, Input, Badge, Surface, Card, Wordmark, AccountTypeCard, WorkCard, JourneyCard, EmptyState)
├── supabase/
│   ├── migrations/         0001 … 0014 — applied to production
│   ├── migrations_drafts/  Future migration proposals (NOT auto-applied)
│   └── seed.sql
└── docs/                   See "Documentation" below
```

---

## Setup

> First time, or non-technical? Use the [founder's setup guide](#new-here-start-with-this-guide) near the top of this file instead — it covers the same ground with full explanations. This section is the condensed version for anyone who already has Node/pnpm/Supabase workflows down.

Requires **Node ≥ 20** and **pnpm ≥ 9**.

```bash
git clone git@github.com:justinWaves/artistri-1.2.git
cd artistri-1.2
pnpm install
cp .env.example apps/web/.env.local   # then fill it in
pnpm dev
```

Open <http://localhost:3000>.

> **Don't keep this repo inside Dropbox, iCloud Drive, or any other syncing folder.** Node monorepos generate a lot of file churn (`node_modules/`, `.next/`, `.expo/`, Turbo cache) that sync clients are not designed to handle, and Unicode-rich folder names tend to produce phantom directories. Keep it at `~/web-dev/artistri-1.2` or similar.

### Environment variables

Minimum to render dynamic pages locally:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Plus, to use the media plane:

```
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_R2_ACCESS_KEY_ID=
CLOUDFLARE_R2_SECRET_ACCESS_KEY=
CLOUDFLARE_R2_BUCKET_MEDIA=artistri-media-dev
```

The complete catalog with notes on each variable lives in [`docs/ENVIRONMENT.md`](docs/ENVIRONMENT.md), and a template is committed at [`.env.example`](.env.example) (root).

> Marketing pages (`/`, `/welcome`, `/about`, `/apply`) and the auth gateway render without any environment file. The DB-backed routes (`/invite`, `/discover`, `/creators/[slug]`, `/works/[creator]/[work]`, `/collections/[slug]`, and the entire admin console) need Supabase credentials or they will 500.

---

## Run

```bash
pnpm dev               # web only — the default, what you want 99% of the time
pnpm dev:web           # explicit alias for above
pnpm dev:mobile        # Expo Metro bundler at :8081 (only when actively touching mobile)
pnpm dev:all           # both at once — rarely useful, Expo prefers its own terminal

pnpm storybook         # Storybook at :6006 — the design system surface
pnpm build:storybook   # static Storybook build at apps/storybook/storybook-static
```

`pnpm dev` deliberately runs only the web app. Expo's interactive Metro bundler does not share Turbo's multiplexed stdout cleanly, and the web app is the active workspace 99% of the time.

### Design system

There's no prescribed brand/design canon — visual direction is an open decision for whoever builds the next UI surface. What's fixed is where shared styling lives:

- **Assets** — [`apps/web/public/brand/`](apps/web/public/brand/) (current wordmark, app icon).
- **Tokens** — [`packages/design-tokens/`](packages/design-tokens/).
- **Components** — [`packages/ui/`](packages/ui/).
- **Live demo** — `pnpm storybook` → http://localhost:6006.

> **Rule for new pages:** if you find yourself writing a hex value, stop and check `packages/design-tokens/src/colors.ts`. If the color you need doesn't exist, ask whether it's a one-off (rejected in review) or a missing token (added to the foundations).

> **Theme default:** the app ships `defaultTheme="dark"` via `next-themes`. First-time visitors land on the canonical dark expression; any explicit user choice persisted under `artistri-theme` always wins.

### Account model

Artistrí has four canonical account types — **Collector**, **Creator**, **Curator**, **Venue** — and a single human (Profile) may hold memberships in many Accounts via `AccountMembership`. See [`docs/ACCOUNT_TYPES.md`](docs/ACCOUNT_TYPES.md) and [`docs/PRODUCT_ARCHITECTURE.md`](docs/PRODUCT_ARCHITECTURE.md). The forward-looking type definitions live in [`packages/product-types/`](packages/product-types/). The live DB schema did not converge on the original `0002_account_model_proposal` draft; that proposal was retired in the M4.5 sprint. The actual account-shaped schema is being built up incrementally via migrations `0008`–`0014` and beyond (see [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) and [`docs/ROADMAP.md`](docs/ROADMAP.md) Milestone 4).

---

## Quality gates

```bash
pnpm typecheck         # all workspace packages, ~2s warm
pnpm lint
pnpm format            # write
pnpm format:check      # CI-safe, no writes
pnpm build             # full Turbo build, mirrors Vercel
```

Vercel runs `next build` directly — `pnpm typecheck` is your local guardrail.

---

## Database

### Migrations

The `supabase/migrations/` folder is the single source of truth for the live schema. Numbered, append-only, applied to production via `supabase db push --linked`.

| | File | Purpose |
| --- | --- | --- |
| 0001 | `0001_initial_schema.sql` | Profiles, creator/work/journey/collection tables, RLS baseline |
| 0002 | `0002_profiles_staff_identity_fields.sql` | Structured staff identity (display name, role, bio, avatar) |
| 0003 | `0003_promote_founding_super_admins.sql` | Seeds the founding super-admin set |
| 0004 | `0004_early_invite_requests.sql` | `/invite` lead capture table + admin RLS |
| 0005 | `0005_early_invite_requests_source.sql` | `?source=…` attribution column |
| 0006 | `0006_early_invite_requests_consent_versioning.sql` | Consent timestamps + legal-doc version stamps |
| 0007 | `0007_early_invite_requests_ip.sql` | Nullable IP column for audit (masked in logs) |

Local Supabase + migration workflow lives in [`docs/SUPABASE_MIGRATIONS.md`](docs/SUPABASE_MIGRATIONS.md) and [`supabase/README.md`](supabase/README.md).

### Generate Supabase types

After applying schema changes to the live project:

```bash
pnpm dlx supabase gen types typescript \
  --project-id "$SUPABASE_PROJECT_ID" \
  --schema public > packages/db/src/database.types.ts
```

The placeholder `database.types.ts` checked into the repo is intentionally minimal — the generated file replaces it.

---

## Provisioning admins

Admins are provisioned with `pnpm seed:admins`, which reads `scripts/admins.json` (gitignored) and creates / promotes the listed users in Supabase via the service-role client.

```bash
cp scripts/admins.example.json scripts/admins.json
# fill scripts/admins.json with UNIQUE strong passwords per admin
pnpm seed:admins --dry-run        # preview, never writes
pnpm seed:admins                  # create + promote
pnpm seed:admins --rotate-passwords  # also rotate existing passwords
```

**Credentials hygiene — non-negotiable:**

- Every admin gets a **unique** strong password (e.g. `openssl rand -base64 24`). Never share a value across accounts.
- `scripts/admins.json` is gitignored. Treat it as a secret — keep the canonical copy in 1Password / a sealed vault and remove the local file when you are not actively seeding.
- **Never** commit a password, never paste one into a chat or ticket, never use a shared "temporary password". Rotate immediately after seeding.
- The seed script rejects placeholder values copied from the example file and anything shorter than 12 characters.

Full rules and rationale live in [`docs/ACCOUNT_TYPES.md`](docs/ACCOUNT_TYPES.md#provisioning-admins).

---

## Architecture boundaries

These are not preferences. Breaking them produces real, predictable damage.

1. **Vercel hosts. Cloudflare delivers media. Supabase owns metadata. Stripe owns money.** Each plane has a single responsibility. Don't blur them.
2. **Media bytes never traverse Vercel or Supabase Storage.** Browsers PUT directly to R2 with a signed intent issued by the server. Reads use signed download URLs. The serverless platform never proxies asset bytes.
3. **The service-role Supabase key has exactly two homes:** `apps/web/lib/supabase/server.ts` (route handlers and RSC) and Stripe webhook handlers. Never expose it client-side, never put it in a shared package.
4. **Zod schemas in `@artistri/schemas` are the source of truth.** Database types in `@artistri/db/database.types.ts` are generated from Postgres and must agree with the Zod side. If they disagree, fix the schema first.
5. **The work page is the product.** Authorship, story, and process are visible above commerce. Don't bury the human.
6. **PII never travels unmasked through logs.** `submitInviteRequest` masks email + IP at every `console.warn` / `console.error`; new server actions touching user data must follow the same pattern.

---

## Documentation

Every doc has one job. Read whichever applies.

**Design**

- [`docs/STORYBOOK.md`](docs/STORYBOOK.md) — how to run + extend Storybook

**Product**

- [`docs/PRODUCT_DOCTRINE.md`](docs/PRODUCT_DOCTRINE.md) — what Artistrí is and isn't
- [`docs/ACCOUNT_TYPES.md`](docs/ACCOUNT_TYPES.md) — Collector / Creator / Curator / Venue
- [`docs/PRODUCT_ARCHITECTURE.md`](docs/PRODUCT_ARCHITECTURE.md) — future-safe product object shapes
- [`docs/PRODUCT.md`](docs/PRODUCT.md) — thesis, MVP scope, guardrails

**Engineering**

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Vercel / Supabase / Cloudflare / Stripe planes
- [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) — tables, enums, lifecycles, RLS
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — push to GitHub, deploy to Vercel
- [`docs/VERCEL_DEPLOY_RUNBOOK.md`](docs/VERCEL_DEPLOY_RUNBOOK.md) — when prod doesn't reach Vercel from `main`
- [`docs/ENVIRONMENT.md`](docs/ENVIRONMENT.md) — every environment variable
- [`docs/SUPABASE_MIGRATIONS.md`](docs/SUPABASE_MIGRATIONS.md) — migration workflow
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — milestones 1 → 7
- [`docs/QA_PREMERGE_TEMPLATE.md`](docs/QA_PREMERGE_TEMPLATE.md) — generic pre-merge QA checklist (copy + fill in per branch)
- [`supabase/README.md`](supabase/README.md) — local Supabase, migrations, seed

---

## Deployment

First deploy on a fresh account? Use [Step 8 of the founder's guide](#new-here-start-with-this-guide) near the top of this file — it's the plain-language walkthrough, including the one repo-specific gotcha (`apps/web/vercel.json` disabling Vercel's auto-deploy-on-push).

For the original production setup (`apps/web` deploying to Vercel as `artistri-web` via GitHub Actions + `VERCEL_TOKEN` rather than Vercel's Git integration), see the full step-by-step in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md). When `main` does not reach production under that setup, walk [`docs/VERCEL_DEPLOY_RUNBOOK.md`](docs/VERCEL_DEPLOY_RUNBOOK.md) before touching anything else — the three independent failure modes (co-authored-by trailers, missing `VERCEL_TOKEN`, mismatched commit author email) are easy to confuse.

---

## License

Private — all rights reserved.
