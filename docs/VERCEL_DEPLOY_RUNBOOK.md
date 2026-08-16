# Vercel production deploy — runbook (Artistrí)

Use this when `main` deploys look stuck, the GitHub Action fails fast, or Vercel shows "Blocked / contributing access". Production for `artistri-web` is intentionally not Vercel's Git integration; see [`DEPLOYMENT.md`](./DEPLOYMENT.md).

## How production actually deploys

- Vercel Git integration is off (`apps/web/vercel.json` → `git.deploymentEnabled: false`).
- Production runs from [`.github/workflows/deploy-vercel-production.yml`](../.github/workflows/deploy-vercel-production.yml) using `VERCEL_TOKEN`.
- Local commit author and Cursor co-author stripping come from [`scripts/install-git-hooks.sh`](../scripts/install-git-hooks.sh), invoked by `pnpm install`.

If any one layer fails, production can stay stale while logs point at different culprits.

## Three stacked failure modes — check all of them

### 1. `Co-authored-by: Cursor` trailers

Vercel Hobby treats `cursoragent@cursor.com` as an extra contributor and blocks the Git path. The hooks under `.githooks/` strip those trailers on new commits. Stale remote branches whose history still contains them can keep triggering bad previews; delete those branches.

### 2. Missing `VERCEL_TOKEN`

The Action exits in seconds at `Require VERCEL_TOKEN` and the Vercel CLI never runs. Add the secret at GitHub → Settings → Secrets and variables → Actions, generated from [vercel.com/account/tokens](https://vercel.com/account/tokens).

### 3. HEAD commit author email

Even with the token, Vercel can reject if the pushed commit's author is `@users.noreply.github.com` or any address it can't reconcile to a verified account. This repo pins `justinwaves` / `jwmusicco@gmail.com` via `install-git-hooks.sh` (matches the last known-good Git-era deploy `eec5815`).

Outside tools (`gh auth setup-git`, GitHub Desktop, etc.) can overwrite `user.email` after install. If deploys regress, check `git config user.email` in the repo before pushing.

## Quick checklist

| Check | Where |
| --- | --- |
| `VERCEL_TOKEN` set | GitHub repo → Settings → Secrets → Actions |
| Last workflow green | Actions tab → "Deploy web (Vercel production)" |
| Local author | `git config user.email` and `user.name` in repo root |
| No Cursor trailer on HEAD | `git log -1 --format=full` |
