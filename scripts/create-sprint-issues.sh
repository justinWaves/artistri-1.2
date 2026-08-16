#!/usr/bin/env bash
# One-time script to create creator-pipeline sprint issues.
# Run from repo root: bash scripts/create-sprint-issues.sh
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO"

create() {
  local title="$1"
  local labels="$2"
  local body_file="$3"
  gh issue create --title "$title" --label "$labels" --body-file "$body_file"
}

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# --- Infra: branch protection (human) ---
cat > "$TMP/01-human.txt" <<'EOF'
## Context

CI workflow `.github/workflows/ci.yml` runs typecheck, lint, test, and build on every PR. Branch protection and Cursor ↔ GitHub integration cannot be configured from code — repo admin must do this once.

See `docs/BRANCH_PROTECTION_SETUP.md`.

## Acceptance criteria

- [ ] GitHub branch protection on `main`: require PR, require **`quality`** status check, require up-to-date branch
- [ ] Cursor GitHub integration connected (admin)
- [ ] Optional: Bugbot enabled on `artistri` repo
- [ ] Verified: a failing-test PR cannot merge; green PR can merge

## Files / areas

- GitHub Settings → Branches
- Cursor dashboard → Integrations

## Required tests

N/A — operational setup.

## Out of scope

- Changing CI workflow logic (separate ticket)

## Agent instructions

- [x] Requires human-only (secrets / dashboards)
EOF
create "[Infra] Enable branch protection + Cursor GitHub integration" "human-only,sprint:creator-pipeline,infra" "$TMP/01-human.txt"

# --- WS0 ---
cat > "$TMP/ws0.txt" <<'EOF'
## Context

Media uploads and public cover URLs require Cloudflare R2 env vars in Vercel production. Without them, `/api/media/upload-intent` returns 503 and nothing renders on the Channel.

Sprint brief: `docs/briefs/creator-pipeline-sprint.md` § WS0.

## Acceptance criteria

- [ ] Confirm all vars set in Vercel **production** for `artistri-web`:
  - `CLOUDFLARE_ACCOUNT_ID`
  - `CLOUDFLARE_R2_ACCESS_KEY_ID`
  - `CLOUDFLARE_R2_SECRET_ACCESS_KEY`
  - `CLOUDFLARE_R2_BUCKET_MEDIA`
  - `CLOUDFLARE_R2_PUBLIC_BASE_URL`
- [ ] Smoke test: authenticated creator can upload a cover via `/app/create` and the public URL loads in browser
- [ ] Document any gaps in issue comment

## Files / areas

- Vercel project `artistri-web` env settings
- `docs/ENVIRONMENT.md`

## Required tests

N/A — ops verification.

## Out of scope

- Code changes unless env naming/docs drift found

## Agent instructions

- [x] Requires human-only (Vercel dashboard)
EOF
create "[WS0] Verify R2 production env for media uploads" "human-only,sprint:creator-pipeline,ws0-ops" "$TMP/ws0.txt"

# --- WS1 ---
cat > "$TMP/ws1.txt" <<'EOF'
## Context

`/api/media/upload-intent` hard-rejects non-image uploads, but `CreateWorkForm` posts `audio` for music snippets — snippet upload fails today. Cover upload works but does not populate `hero_media_*`, so the Channel Stage falls back instead of using the adaptive hero fields from migration 0016.

Sprint brief: `docs/briefs/creator-pipeline-sprint.md` § WS1.

## Acceptance criteria

- [ ] `/api/media/upload-intent` accepts `asset_type: 'audio'` (video still rejected)
- [ ] `attachCover` sets `works.hero_media_url`, `hero_media_type='image'`, sensible `hero_aspect` / `hero_fit_mode` defaults
- [ ] Music snippet upload + `saveMusicSnippet` works end-to-end when R2 is configured
- [ ] Unit tests for any new pure validation helpers
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` green

## Files / areas

- `apps/web/app/api/media/upload-intent/route.ts`
- `apps/web/lib/works/actions.ts` (`attachCover`)
- `apps/web/components/app/CreateWorkForm.tsx` (if UX tweaks needed)

## Required tests

- Extend `packages/schemas` or add helper tests if new validation extracted

## Out of scope

- Video upload
- Vertical video hero authoring
- UI redesign of create form

## Agent instructions

- [x] Safe for Cursor Cloud Agent (@cursor on this issue)
EOF
create "[WS1] Media pipeline — audio upload + image hero wiring" "agent-ready,sprint:creator-pipeline,ws1-media" "$TMP/ws1.txt"

# --- WS2 ---
cat > "$TMP/ws2.txt" <<'EOF'
## Context

Creators are invite-only. Admin invite list already supports status lifecycle (`new → reviewed → invited → converted`) but "Mark invited" only flips a flag — no redeemable code exists. We need per-row, email-bound, single-use codes on `early_invite_requests`.

Sprint brief: `docs/briefs/creator-pipeline-sprint.md` § WS2.

## Acceptance criteria

- [ ] Migration `0017`: add `invite_code`, `invite_code_issued_at`, `invite_code_redeemed_at`, `invite_code_revoked_at` to `early_invite_requests`
- [ ] Admin: **Send invite** mints code + sets status `invited` (existing trigger stamps `invited_at`)
- [ ] Admin UI shows copyable code + link `/signup?invite=CODE` + Resend/Revoke
- [ ] Server helpers: generate code, validate (exists, not revoked, not redeemed, email matches lead)
- [ ] Unit tests for code generation + validation rules
- [ ] Update `docs/DATA_MODEL.md`
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` green

## Files / areas

- `supabase/migrations/0017_invite_codes.sql`
- `apps/web/app/(admin)/admin/invite-list/` (actions + row menu)
- `apps/web/lib/invite/` (new redemption helpers)
- `packages/db/src/database.types.ts` (regenerate if applicable)

## Required tests

- Invite code validator (email match, revoked, redeemed)
- Code format / uniqueness constraints where testable without DB

## Out of scope

- Email automation (manual copy link for now)
- Bulk send UI
- WS3 onboarding redemption (separate ticket — but export validators for reuse)

## Agent instructions

- [x] Safe for Cursor Cloud Agent (@cursor on this issue)
EOF
create "[WS2] Invite codes — migration + admin send/revoke" "agent-ready,sprint:creator-pipeline,ws2-invite" "$TMP/ws2.txt"

# --- WS3 ---
cat > "$TMP/ws3.txt" <<'EOF'
## Context

Self-serve creator onboarding at `/app/onboarding` gated by invite code from WS2. On success: create `creators` row, convert lead (`converted` + `converted_profile_id`), unblock `/app/create`.

Depends on **WS2** (invite code validation).

Sprint brief: `docs/briefs/creator-pipeline-sprint.md` § WS3.

## Acceptance criteria

- [ ] `/app/onboarding` page + server action for creator profile (artist name, slug, bio, location, links)
- [ ] Requires valid invite code; email must match `early_invite_requests.email_normalized`
- [ ] On success: `creators` row created, lead → `converted`, `invite_code_redeemed_at` set
- [ ] Flow: `/signup?invite=CODE` → auth → onboarding (preserve code in redirect)
- [ ] Repoint "Start creator setup →" links in `/app/works` and `/app/create`
- [ ] Block double-onboarding (existing `creator_id`)
- [ ] Unit tests for redemption + slug validation
- [ ] Retire legacy `(creator)` routes/shell if fully superseded
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` green

## Files / areas

- `apps/web/app/(app)/app/onboarding/`
- `apps/web/lib/invite/` or `apps/web/lib/onboarding/`
- `apps/web/lib/auth/` (redirect carry)
- Remove `(creator)/` group if safe

## Required tests

- Invite redemption validator integration with email binding
- Creator slug Zod rules

## Out of scope

- Curator/venue onboarding (creator only this sprint)
- Stripe, commerce

## Agent instructions

- [x] Safe for Cursor Cloud Agent (@cursor on this issue)
EOF
create "[WS3] Self-serve creator onboarding (/app/onboarding)" "agent-ready,sprint:creator-pipeline,ws3-onboarding" "$TMP/ws3.txt"

# --- WS4 ---
cat > "$TMP/ws4.txt" <<'EOF'
## Context

`publishWork` sets status `submitted`, but Channel only shows `published`/`featured`. `/admin/works` is a static stub with one hardcoded row. This is the missing link between creator publish and live Channel.

Sprint brief: `docs/briefs/creator-pipeline-sprint.md` § WS4.

## Acceptance criteria

- [ ] `/admin/works` lists real `submitted` works from DB (title, creator, medium, status, created)
- [ ] Preview: cover, snippet, story excerpt, journey note
- [ ] **Approve** → `published` + `published_at` (now())
- [ ] **Request changes** → `draft` + optional admin note
- [ ] **Feature** → `featured`
- [ ] **Remove** / archive path documented
- [ ] Admin-only server actions + `revalidatePath('/app/discover')`
- [ ] Unit tests for status transition validation
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` green

## Files / areas

- `apps/web/app/(admin)/admin/works/page.tsx`
- New `apps/web/lib/admin/works-actions.ts` or similar
- `packages/schemas/src/work.ts` (`WorkAdminUpdateSchema`)

## Required tests

- Allowed status transitions (submitted → published, etc.)

## Out of scope

- Email notifications to creator
- Bulk moderation
- Edition/commerce approval

## Agent instructions

- [x] Safe for Cursor Cloud Agent (@cursor on this issue)
EOF
create "[WS4] Admin work review queue + approve to Channel" "agent-ready,sprint:creator-pipeline,ws4-admin" "$TMP/ws4.txt"

# --- WS5 ---
cat > "$TMP/ws5.txt" <<'EOF'
## Context

Thin polish pass after pipeline works. Channel Stage and Work Viewer should handle real creator content gracefully (empty states, image hero, mobile layout).

Depends on **WS1** (hero) and ideally **WS4** (live content to test against).

Sprint brief: `docs/briefs/creator-pipeline-sprint.md` § WS5.

## Acceptance criteria

- [ ] Empty Channel state when no published works (helpful copy, not broken layout)
- [ ] Image hero renders correctly on desktop + mobile aspect ratios
- [ ] Mobile Channel: no overlap with topbar/bottom nav; action rail usable
- [ ] No new features, schema changes, or color system drift
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` green

## Files / areas

- `apps/web/components/app/channel/*`
- `apps/web/app/(app)/app/discover/page.tsx`

## Required tests

- Only if extracting pure layout helpers; otherwise manual QA checklist in PR

## Out of scope

- Journey build-out
- Vertical video hero
- Save/collect logic changes

## Agent instructions

- [x] Safe for Cursor Cloud Agent (@cursor on this issue)
EOF
create "[WS5] Channel + Work Viewer polish (thin pass)" "agent-ready,sprint:creator-pipeline,ws5-polish" "$TMP/ws5.txt"

# --- WS6 ---
cat > "$TMP/ws6.txt" <<'EOF'
## Context

Acceptance test for the full sprint. Walk the happy path with 1–2 real creators from the invite list.

Depends on **WS0–WS5** complete.

Sprint brief: `docs/briefs/creator-pipeline-sprint.md` § WS6.

## Acceptance criteria

- [ ] Admin sends invite to real lead → code + link copied
- [ ] Creator redeems code, completes onboarding, authors work with cover + snippet + journey note
- [ ] Creator publishes (submitted)
- [ ] Admin approves → work visible on `/app/discover` and `/app/channel/[slug]`
- [ ] Save/Collect smoke test on approved work
- [ ] QA notes posted as issue comment (desktop + mobile viewports)
- [ ] Any bugs filed as separate issues linked here

## Files / areas

- Production `artistri-web`
- Admin console + `/app/*`

## Required tests

- Regression: `pnpm test` still green after any fixes from QA

## Out of scope

- New features discovered during QA (file new tickets)

## Agent instructions

- [x] Requires human-only (real users + production)
EOF
create "[WS6] E2E QA — onboard real creators through full loop" "human-only,sprint:creator-pipeline,ws6-qa" "$TMP/ws6.txt"

echo "Done. List issues:"
gh issue list --label "sprint:creator-pipeline" --limit 20
