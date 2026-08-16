# supabase/migrations_drafts/

> **These files are NOT real migrations.** Supabase CLI / `db push`
> reads from `supabase/migrations/`, not from this directory.

This is the staging area for migration **proposals** — schema
designs that are written down, reviewed, and (when approved)
promoted to actual migrations in `supabase/migrations/`.

## Why drafts live here

Some schema changes touch user-facing data (profiles, accounts,
identity). Those changes deserve a paper trail, founder review, and
a backfill plan before the file is ever copied into the active
migrations directory.

## Workflow

1. Author a proposal here (e.g. `0002_account_model_proposal.sql`).
2. Open a PR. Review covers schema shape, indexes, FK choices, RLS
   policy design, and backfill strategy.
3. On approval, copy the file into `supabase/migrations/` with a
   real serial number. Strip the `_proposal` suffix and the review
   notes at the bottom.
4. Run `pnpm dlx supabase db push` against staging, run the
   backfill script (separately, never inside the migration file
   itself), verify, then promote to production.

## Current proposals

_None._

## Retired proposals

| File | Retired | Reason |
|---|---|---|
| `0002_account_model_proposal.sql` | 2026-06 (M4.5) | The single-cutover `accounts` / `account_memberships` migration was retired in favor of incremental migrations (`0008`–`0014` and beyond) that bring the live schema toward the canonical `packages/product-types` shape one slice at a time. See [`docs/PRODUCT_ARCHITECTURE.md` § Migration path](../../docs/PRODUCT_ARCHITECTURE.md). |
