# Creator application form

Labels: enhancement, onboarding, creator

Branch: `feat/creator-application-form`

Brief: `docs/briefs/signup-onboarding-sprint.md` (ticket 5)

## Summary

Replace the `/apply/creator` coming-soon gateway with the real creator
application: a lean questionnaire, one example work (image/audio → R2),
and the process video (→ Cloudflare Stream). Submit creates/finalizes an
`applications` row (`type=creator`, `status=submitted`), fires the
"application received" email to the applicant and the "new application"
email to admins. The applicant must be a signed-in Collector.

## Product decisions (locked)

- **Applicant applies as a signed-in Collector.** If unauthenticated, route through collector signup (ticket 2) first, then return to the form.
- **Lean, welcoming questionnaire** — authenticity + type-routing, never taste. Fields locked in the brief.
- **One example work.**
- **Human-made attestation required** to submit.
- **Turnstile** on submit.
- Draftable — progress saves; submit is the explicit final step.

## Scope

### 1. Route + form
- Convert `apps/web/app/apply/creator/*` from `ComingSoonGateway` to the real multi-step form (or single long form) backed by ticket 3's draft actions.
- Fields (canonical set from the brief):
  - Practice medium (music / visual / physical / food / events).
  - Practice, one line.
  - **Routing question:** "Is the work you want to publish *originated by you*, or do you mostly recontextualize others' work?" — inline copy noting that recontextualizing is a wonderful Curator practice, with a link to `/apply/curator`.
  - Example work: title, medium, artifact upload (image/audio via application-scoped intent), one-line description.
  - Process video: Stream upload (ticket 4), ~3–5 min guidance.
  - Human-made attestation checkbox (required).
  - Links (optional).
- Use `packages/ui` primitives + design tokens only; Ember Coral accent; warm surfaces.

### 2. Submit action
- `submitApplication` server action: validate via Zod (ticket 3 schema), require attestation + work + video, run Turnstile + rate-limit + honeypot, flip `status` `draft → submitted`.
- Link to the applicant's `early_invite_requests` lead if one matches their email (set `lead_id`).
- Fire `ApplicationReceived` (applicant) + `AdminNewApplication` (admins) via ticket 1's `sendEmail`.

### 3. Post-submit state
- Confirmation screen: "We've got it — here's what happens next." Show application status; allow viewing (read-only) while pending; allow edits only while `needs_more_info`.

### 4. Entry points
- Point the `/signup` creator card and any "become a creator" CTAs at `/apply/creator` (auth-gated).

## Out of scope

- Curator form (ticket 7 — this ticket's components should be factored for reuse).
- Admin review UI (ticket 6).
- Multi-work portfolios.
- Editing an application after a final decision (approved/declined).

## Relevant files

- `apps/web/app/apply/creator/*`, `apps/web/components/landing/coming-soon-gateway.tsx`
- `apps/web/lib/applications/{actions,schema}.ts` (ticket 3)
- `apps/web/app/api/media/upload-intent` + `stream-upload-intent` (tickets 3/4)
- `apps/web/lib/security/turnstile.ts`, `apps/web/lib/invite/rate-limit.ts`
- `packages/email` (ticket 1)
- `apps/web/app/signup/page.tsx` (creator card CTA)

## Acceptance criteria

- A signed-in Collector can complete + submit a creator application (questionnaire + one example work + process video); an unauthenticated visitor is routed to sign up first, then back.
- Submit is blocked without the human-made attestation, an example work, and a video.
- On submit: row is `submitted`, lead linked when email matches, applicant + admins emailed.
- Draft progress persists; a pending application is viewable read-only; `needs_more_info` re-opens editing.
- Turnstile + honeypot + rate-limit active on submit.
- `pnpm typecheck && pnpm lint && pnpm test && pnpm build` all pass.
