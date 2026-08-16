# Curator application form

Labels: enhancement, onboarding, curator

Branch: `feat/curator-application-form`

Brief: `docs/briefs/signup-onboarding-sprint.md` (ticket 7)

## Summary

Fork of the creator application (ticket 5) for Curators — the "shape
taste" lane: DJs, magazines, critics, gallerists, labels, scene builders
(`ACCOUNT_TYPES.md`). Same skeleton, **lighter and video-free**: the
questionnaire asks what they've *shaped* rather than what they *made*, and
there is no process video or human-made attestation. Reviews flow through
the same `/admin/creators` queue (ticket 6) with `type=curator`.

## Product decisions (locked)

- **Reuse ticket 5's form components** — the creator form should already be factored for this.
- **No process video, no human-made attestation** — curation isn't authorship.
- Routing question inverts: "What have you shaped — scenes, collections, a point of view?" with a link back to `/apply/creator` for people who actually originate work.
- Approve promotes into the **curator** workspace lane (per `DashboardRole`), not creator.

## Scope

### 1. Route + form
- Convert `apps/web/app/apply/curator/*` from `ComingSoonGateway` to the real form (reusing ticket 5 components).
- Fields:
  - Practice type (DJ/selector, publication, critic, gallery, label, scene/collective, other) + one line.
  - "What have you shaped?" — free text; optional links to prior work (playlists, zine, gallery, mixes).
  - One example of shaped context (optional artifact via application-scoped upload, or link).
- `type=curator` application draft/submit via ticket 3 actions.

### 2. Submit + emails
- Same submit guards (Turnstile / honeypot / rate-limit); `status → submitted`; email `ApplicationReceived` + `AdminNewApplication`.

### 3. Review integration
- Ensure the ticket 6 queue renders curator applications correctly (no video block; show shaped-context fields). **Approve** promotes to the curator lane rather than creating a `creators` row.
- Wire the `/signup` curator card + `/curator` coming-soon CTA to `/apply/curator` (auth-gated).

### 4. Docs
- Update `docs/ACCOUNT_TYPES.md` curator rows (currently "Apply for a curator account (`/apply/curator`)" — make it real).

## Out of scope

- Curator workspace surfaces (`/app/create-set`, `/app/sets`) — separate milestone.
- Venue application (later sprint).
- Distinct curator review UI beyond what ticket 6 handles.

## Relevant files

- `apps/web/app/apply/curator/*`
- Creator form components from ticket 5 (reuse)
- `apps/web/lib/applications/*` (ticket 3)
- `apps/web/app/(admin)/admin/creators/*` (ticket 6 — curator handling)
- `apps/web/app/signup/page.tsx`, `apps/web/app/curator/*`
- `docs/ACCOUNT_TYPES.md`

## Acceptance criteria

- A signed-in Collector can submit a curator application (no video, no attestation); an unauthenticated visitor signs up first, then returns.
- Curator applications appear in the admin queue and render without the video/attestation blocks.
- **Approve** promotes the applicant into the curator lane (not a `creators` row) and emails them.
- `/signup` curator card and `/curator` funnel into the real form.
- `docs/ACCOUNT_TYPES.md` reflects the real curator application.
- `pnpm typecheck && pnpm lint && pnpm test && pnpm build` all pass.
