# Branch protection setup (one-time, repo admin)

CI workflow **`.github/workflows/ci.yml`** runs on every pull request to
`main`. To enforce "no merge unless green," configure branch protection
in GitHub (agents and humans cannot set this from code).

## Steps

1. Open **GitHub → justinWaves/artistri → Settings → Branches**.
2. Add or edit rule for **`main`**:
   - ☑ **Require a pull request before merging**
   - ☑ **Require status checks to pass before merging**
   - Search and select: **`quality`** (job name from CI workflow)
   - ☑ **Require branches to be up to date before merging**
   - ☑ **Do not allow bypassing the above settings** (recommended)
3. Optional — **Cursor Bugbot** (if enabled):
   - Add required check **`Cursor Bugbot`**
   - Enable **fail on unresolved issues** in Cursor dashboard if you
     want findings to block merge (default is neutral-only).

## Cursor ↔ GitHub (for Cloud Agents)

1. **Cursor dashboard → Integrations → GitHub** — connect with admin.
2. Enable **Bugbot** per repo at `cursor.com/dashboard/bugbot` (optional).
3. Launch agents from issues: comment **`@cursor`** on an issue labeled
   **`agent-ready`**, or use Cursor Automations for label triggers.

## Verify

1. Open a test PR that intentionally fails `pnpm test`.
2. Confirm merge button is blocked until fixed.
3. Merge only after **quality** check is green.

## Deploy note

Production still deploys via **Deploy web (Vercel production)** on push to
`main` (requires `VERCEL_TOKEN` secret). Branch protection ensures only
green PRs reach `main`.
