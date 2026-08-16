# Deployment — Artistrí

This guide covers pushing the Artistrí monorepo to a private personal GitHub repository named `artistri` and deploying `apps/web` to a personal Vercel account as the project `artistri-web`.

> **Naming reminder.** The public brand is **Artistrí**. Every technical identifier — repo slug, package scope, Vercel project, Supabase project, Cloudflare bucket — uses ASCII-safe `artistri` (no accent, no emoji, no spaces).

## Prerequisites

- Node ≥ 20, pnpm ≥ 9 installed locally.
- A GitHub account with SSH access set up.
- A personal Vercel account (no team/org).
- (Optional, but recommended for full functionality) Supabase, Cloudflare R2, and Stripe accounts.

The local Git repository root is **`🌿 Artistrí/artistri`**. The parent folder `🌿 Artistrí/` is purely a local organizational container that may hold sibling Artistrí projects (design files, assets, partner repos). It is not part of the repo and is not referenced by any tooling.

## A. Push to GitHub

From the repo root (`🌿 Artistrí/artistri`):

```bash
git init
git add .
git commit -m "Initial Artistrí MVP monorepo skeleton"
git branch -M main
git remote add origin git@github.com:<MY_GITHUB_USERNAME>/artistri.git
git push -u origin main
```

Create the GitHub repo first (private, no README/license/.gitignore — the local repo already has them) at `https://github.com/new`:

- Owner: your personal account (do **not** create a GitHub organization in this step)
- Repository name: `artistri`
- Visibility: **Private**

## B. Deploy to Vercel (personal account)

1. Log into your **personal** Vercel account at <https://vercel.com>.
2. Click **Add New… → Project**.
3. Import the private GitHub repo named **`artistri`**.
4. Configure the project:
   - **Project Name:** `artistri-web`
   - **Framework Preset:** Next.js
   - **Root Directory:** `apps/web`
   - **Install Command:** `pnpm install` _(Vercel auto-runs this from the workspace root and fans out across all packages)_
   - **Build Command:** `next build` _(default — runs from `apps/web/`. Do **not** use `pnpm build --filter=web` here; the `--filter` flag is Turborepo-scoped and only valid from the workspace root, not from inside `apps/web`.)_
   - **Output Directory:** _(leave default — Vercel auto-detects `.next`)_
5. Add environment variables. Open `.env.example` in this repo and add each variable in Vercel for both **Production** and **Preview** environments. At minimum, for the homepage to render:
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_SITE_NAME`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (Production + Preview, marked as Sensitive)

   See [`ENVIRONMENT.md`](./ENVIRONMENT.md) for the full table.
6. Click **Deploy**.

## C. After deploy

- Visit the production URL Vercel gives you. The homepage should render with the Artistrí marketing copy.
- Hit `/api/health` — it should return `{"status":"healthy", ...}` JSON.
- **Production branch:** In **Project Settings → Git**, set **Production Branch** to **`main`**.
- In **Project Settings → Git**, confirm **Preview Deployments** are enabled for branches and PRs (Vercel default).
- (Optional) Add a custom production domain under **Project Settings → Domains**.

## Vercel project at a glance

| Setting | Value |
| --- | --- |
| Project name | `artistri-web` |
| Framework | Next.js |
| Root directory | `apps/web` |
| Install command | `pnpm install` |
| Build command | `next build` |
| Output directory | _(default)_ |
| Node version | 20.x or newer (Vercel default) |
| Production from `main` | **GitHub Actions** + secret `VERCEL_TOKEN`; Git auto-deploy **off** in [`vercel.json`](../apps/web/vercel.json) |

## Production deploy (GitHub Actions)

Vercel's Git integration is **off** for this project ([`apps/web/vercel.json`](../apps/web/vercel.json)). Production deploys from `main` via [`.github/workflows/deploy-vercel-production.yml`](../.github/workflows/deploy-vercel-production.yml) using repo secret `VERCEL_TOKEN` (from [vercel.com/account/tokens](https://vercel.com/account/tokens)). `pnpm install` also installs hooks under `.githooks/` that strip `Co-authored-by: Cursor` trailers and pin the repo-local Git author.

When a deploy looks stuck, see [`VERCEL_DEPLOY_RUNBOOK.md`](./VERCEL_DEPLOY_RUNBOOK.md).

## Suggested adjacent project naming

Use these names when you create the rest of the planes so identifiers stay consistent across services:

- Supabase project: **`artistri-mvp`**
- Cloudflare R2 bucket (dev): **`artistri-media-dev`**
- Cloudflare R2 bucket (prod, later): **`artistri-media-prod`**
- Cloudflare Stream (later): no separate name; use API tokens scoped to the personal account
- Stripe account: any name — match the legal entity behind Artistrí

## What this guide intentionally does not do

- Does **not** create a GitHub organization. The repo is owned by your personal account.
- Does **not** create a Vercel team. The deployment is on your personal Hobby plan.
