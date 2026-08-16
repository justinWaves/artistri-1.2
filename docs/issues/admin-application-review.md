# Admin application review queue

Labels: enhancement, admin, onboarding

Branch: `feat/admin-application-review`

Brief: `docs/briefs/signup-onboarding-sprint.md` (ticket 6)

## Summary

`/admin/creators` is currently **hardcoded placeholder data** ("Theo Ines"
etc.). This ticket makes it the real application review queue, following
the already-real `/admin/works` pattern. Reviewers see the questionnaire,
the example work, and signed playback of the process video, then decide:
**Approve** (promote to Creator + email), **Reroute to Curator**,
**Request more info**, or **Decline** — each with a reviewer note and an
automated email.

## Product decisions (locked)

- **Reuse the `/admin/works` review pattern** (`page.tsx` + `works-review-actions.tsx` + `admin_review_note`/`admin_reviewed_at`) — same shell, same interaction grammar.
- **Approve = direct promote + email**: flip `profiles.role` → `creator`, `applications.status` → `approved`, send `ApplicationApproved` → `/app/create-work`. No invite-code round-trip.
- **Reroute, never reject** when an application is really curation: `status` → `rerouted_curator`, email invites them to the curator path.
- Every decision writes a reviewer note + `reviewed_by` + `reviewed_at` (audit trail).
- Language is welcoming; declines are kind and reapply-friendly (see `PRODUCT_DOCTRINE.md`).

## Scope

### 1. Queue surface
- Rebuild `apps/web/app/(admin)/admin/creators/page.tsx` from the static stub into a DB-backed queue reading `applications` (default filter `submitted` + `needs_more_info`), newest first, with type/status filters. Add a query helper (mirror `workQueries.WorkReviewItem`).

### 2. Application detail + review actions
- Detail view: questionnaire answers, the routing answer highlighted, example work (signed image/audio), **signed Stream playback** (ticket 4), links, attestation state, lead attribution.
- `application-review-actions.tsx` (mirror `works-review-actions.tsx`), admin-guarded server actions:
  - **Approve** → `profiles.role` user→creator (reuse the promotion logic from `apps/web/lib/onboarding/actions.ts`), create the `creators` row (status `onboarded`), `applications.status='approved'`, stamp reviewer, email `ApplicationApproved`.
  - **Reroute to Curator** → `status='rerouted_curator'`, email `ApplicationRerouted`.
  - **Request more info** → `status='needs_more_info'` + required note, email `ApplicationNeedsMoreInfo` with the note.
  - **Decline** → `status='declined'` + note, email `ApplicationDeclined` (kind, reapply guidance).
- All actions re-guard with `requireAdmin`, use service-role, revalidate the queue.

### 3. Wiring + nav
- Update the `/admin/creators` sidebar label/entry if needed; keep `ACCOUNT_TYPES.md`'s "creator approval queue (existing)" claim honest by making it real.
- Update `docs/ACCOUNT_TYPES.md` + `docs/CURRENT_APP_STATE.md` to reflect the now-real queue.

### 4. Tests
- Unit-test the status-transition guard (which transitions are legal from which state) and the approve promotion helper.

## Out of scope

- Curator-specific review nuances beyond status handling (ticket 7 reuses this surface; curator approval promotes to the curator lane).
- Per-admin review scopes / assignment.
- Bulk actions.
- The `accounts`/`account_memberships` tables — promotion stays on `profiles.role` this sprint.

## Relevant files

- `apps/web/app/(admin)/admin/creators/page.tsx` (rebuild), `+ application-review-actions.tsx` (new)
- Pattern refs: `apps/web/app/(admin)/admin/works/page.tsx`, `works-review-actions.tsx`
- `apps/web/lib/onboarding/actions.ts` (promotion logic to reuse), `apps/web/lib/applications/*`
- `packages/email` (ticket 1), `packages/media/src/stream.ts` (ticket 4 signed playback)
- `docs/ACCOUNT_TYPES.md`, `docs/CURRENT_APP_STATE.md`

## Acceptance criteria

- `/admin/creators` lists real submitted applications; the "Theo Ines" placeholder is gone.
- A reviewer can open an application and see the full questionnaire, the example work (signed), and play the private process video.
- **Approve** promotes the applicant to Creator (role + `creators` row), marks the application approved, and emails them a link to `/app/create-work`; they can immediately author a work.
- **Reroute / Request more info / Decline** each set the right status, persist a reviewer note, and send the matching email.
- All four transitions are audit-stamped (`reviewed_by`, `reviewed_at`); illegal transitions are rejected.
- Transition guard + promotion helper are unit-tested.
- `pnpm typecheck && pnpm lint && pnpm test && pnpm build` all pass.
