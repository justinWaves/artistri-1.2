# Artistrí — agent context index

**Artistrí is a premium, web-first platform for human-made culture** —
a relationship layer connecting creators, collectors, curators, and
venues through releases, Journeys, libraries, credits, and downloads.
Tagline: *Human-made culture, collected.*

This file is the single entry point for AI agents working in this
repo. Read the Tier-1 docs before any non-trivial change; pull Tier-2
on demand. Don't rediscover `docs/` by hand — start here.

**Execution workflow:** read [`AGENTS.md`](AGENTS.md) for ticket → PR
rules, CI gates, and agent conventions. Sprint briefs live in
[`docs/briefs/`](docs/briefs/).

## Precedence (when docs conflict)

Docs are written by different sprints and occasionally disagree.
Resolve conflicts in this order:

1. **Live code + `supabase/migrations/`** win over every doc on
   *what currently exists* (schema, routes, columns).
2. **`docs/DATA_MODEL.md`** wins on schema *intent* and lifecycles.
3. **`docs/PRODUCT_DOCTRINE.md`** wins on product philosophy and
   what we deliberately do *not* build.
4. Forward-looking docs (`docs/PRODUCT_ARCHITECTURE.md`) describe a
   *target*, not today's schema — they self-label as such.

There is no canonical brand/design-system doc — visual direction
(color, typography, component styling) is left to whoever builds
the next UI surface, not prescribed here.

If you find drift, fix it in the same change rather than papering
over it.

## Tier 1 — canonical context (read first)

| Doc | Owns |
| --- | --- |
| [`docs/PRODUCT.md`](docs/PRODUCT.md) | Thesis, MVP scope, guardrails |
| [`docs/PRODUCT_DOCTRINE.md`](docs/PRODUCT_DOCTRINE.md) | What Artistrí is / isn't; anti-patterns |
| [`docs/PRODUCT_ARCHITECTURE.md`](docs/PRODUCT_ARCHITECTURE.md) | Forward-looking product object model |
| [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) | Tables, enums, RLS, lifecycles, migrations `0001–0016` |

## Tier 2 — reference on demand

| Doc | Owns |
| --- | --- |
| [`docs/CURRENT_APP_STATE.md`](docs/CURRENT_APP_STATE.md) | Live-state + known-debt snapshot (routes, what's real vs scaffold, ticket candidates) |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Milestone status (current: M4.5 shipped) |
| [`docs/ACCOUNT_TYPES.md`](docs/ACCOUNT_TYPES.md) | Collector / Creator / Curator / Venue + `/app/*` surfaces |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Four-plane infra (Vercel / Supabase / Cloudflare / Stripe) |
| [`docs/ENVIRONMENT.md`](docs/ENVIRONMENT.md) | Env var table |
| [`docs/SUPABASE_MIGRATIONS.md`](docs/SUPABASE_MIGRATIONS.md) | How to add / push / verify migrations |

## Tier 3 — operational (not default context)

`docs/DEPLOYMENT.md`, `docs/VERCEL_DEPLOY_RUNBOOK.md`,
`docs/QA_PREMERGE_TEMPLATE.md`, `docs/STORYBOOK.md`.

## Repo shape

```
apps/web         Next.js 15 App Router (the product)
apps/mobile      Expo Router shell (Phase 4)
apps/storybook   Design-system Storybook (packages/ui canon)
packages/        ui, design-tokens, product-types, schemas, types,
                 db, auth, media, analytics, api, config
supabase/        SQL migrations (source of truth for schema) + seed
```

## Commands

```bash
pnpm install                       # also installs .githooks (author + Cursor-trailer pins)
pnpm dev:web                       # boot the web app
pnpm typecheck                     # all workspace packages
pnpm lint
pnpm test                          # vitest unit tests
pnpm build                         # full Turbo build (mirrors CI)
pnpm storybook                     # design-system Storybook
pnpm seed:admins                   # seed admin accounts
```

## Hard rules

- **Visual:** no new primitive styles outside `packages/design-tokens`
  / `packages/ui` — shared component styling lives in those packages,
  not ad hoc in `apps/web`. There is no prescribed brand palette;
  the next surface's design direction is an open decision.
- **Schema:** never remove a `work_medium` (or other) enum value;
  schema converges forward. New columns are additive + re-runnable.
- **Product:** no public like/follower counts, no "for you" algorithmic
  feed, no infinite-scroll on the Channel. Snap belongs inside the
  Work Viewer only. See `PRODUCT_DOCTRINE.md` § Anti-patterns.
- **Commit/deploy:** only commit when asked. Production deploys from
  `main` via GitHub Actions (`VERCEL_TOKEN`), not Vercel Git
  integration — see `docs/VERCEL_DEPLOY_RUNBOOK.md` if `main` stalls.
