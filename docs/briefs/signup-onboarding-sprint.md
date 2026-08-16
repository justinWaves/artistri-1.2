# Signup & application pipeline sprint

> **Sprint goal:** Anyone can create a Collector account self-serve in
> seconds; a maker can apply to become a Creator (questionnaire + one
> example work + a "how I made it" video); the application lands in a
> real admin review queue; an approved applicant is promoted to Creator
> and emailed automatically. Curators get the same skeleton with a
> lighter, video-free application.
>
> **Status:** Planning locked 2026-07-22 with product owner. Issues in
> `docs/issues/`; GitHub label `sprint:signup-onboarding`.

## Framing (read before touching this)

This sprint operationalizes the brand thesis — **"Human-made culture,
collected."** The creator application is **authenticity + type-routing
vetting, never taste-gating.** The process video proves two things:
the work is *human-made* (the anti-AI-slop filter) and the applicant
*originates* work rather than recontextualizing it (Creator vs Curator).
This keeps us aligned with `PRODUCT_DOCTRINE.md` § "Curation protects
signal" and § "Selection is welcoming, not exclusionary" — we protect
signal without gating on prestige or aesthetic conformity. When an
application reads as curation, the reviewer **reroutes to the Curator
path — never rejects.**

## Locked decisions

| Decision | Choice |
| --- | --- |
| Collector access | **Fully open, self-serve** (no invite gate) |
| Collector auth | **Passwordless magic-link first**; password optional |
| Bot defense | **Cloudflare Turnstile** on public signup + application submit, on top of existing honeypot + rate-limit |
| Creator access | **Apply → admin review** (questionnaire + 1 example work + process video) |
| Process video | **Native Cloudflare Stream upload** (env creds already exist) |
| Video schema | **Polymorphic**: `stream_uid` OR external URL — never blocked if Stream integration stalls |
| Approval → account | **Direct promote + email** (applicant is already a logged-in collector; flip `profiles.role` → `creator`, send "you're in"). Invite codes stay for out-of-band hand-picks only |
| Application storage | **New `applications` table** (distinct from `early_invite_requests`); may link back to a lead |
| Applicant identity | Applies **as a logged-in Collector** → uploads scope to `application_id`, session already exists |
| Example work | **One piece** (best-foot-forward; keeps reviewer load sane) |
| Email | **Resend + React Email**; Supabase auth SMTP pointed at Resend so all mail is branded / one sender |
| Curator application | Fork of creator flow; **lighter questionnaire, no process video** |

## End-to-end happy paths

### Collector (frictionless)
```
public signup (Turnstile) → magic-link email → /auth/callback
  → profile auto-provisioned (existing handle_new_user trigger)
  → Collector, done. Full /app/* collector surface available.
```

### Creator (apply → review → promote)
```
signed-in Collector → /apply/creator (real form now, not coming-soon)
  → questionnaire + 1 example work (image/audio → R2)
    + process video (→ Cloudflare Stream)
  → submit (Turnstile) → applications row (status = submitted)
  → applicant emailed "we got it"; admins emailed "new application"
  → /admin/creators review queue (real, not the current stub)
    → Approve   → profiles.role → creator, applications.status = approved,
                  emailed "you're in" → /app/create-work
    → Reroute   → status = rerouted_curator, emailed curator invitation
    → More info → status = needs_more_info + reviewer note, emailed ask
    → Decline   → status = declined, emailed kindly w/ reapply guidance
```

### Curator (lighter apply → review → promote)
```
same as creator, minus the process video; questionnaire asks
"what have you shaped / your point of view" instead of "how you made it".
Approve promotes to the curator workspace path.
```

## Tickets (build order)

| # | Ticket | Issue | Delivers |
| --- | --- | --- | --- |
| 1 | Email infrastructure | [#18](https://github.com/justinWaves/artistri/issues/18) | Resend + React Email + Supabase SMTP. Unblocks every downstream email (and the existing copy-paste invite flow). |
| 2 | Collector self-serve signup | [#19](https://github.com/justinWaves/artistri/issues/19) | Public passwordless signup + Turnstile. Standalone quick win. |
| 3 | Applications data model + uploads | [#20](https://github.com/justinWaves/artistri/issues/20) | `applications` table + RLS + application-scoped R2 uploads (image/audio). Video field polymorphic. |
| 4 | Cloudflare Stream video | [#21](https://github.com/justinWaves/artistri/issues/21) | One-time upload URL, stored UID, signed admin playback. |
| 5 | Creator application form | [#22](https://github.com/justinWaves/artistri/issues/22) | The questionnaire + example work + video, wired to #20/#21. |
| 6 | Admin application review queue | [#23](https://github.com/justinWaves/artistri/issues/23) | Replace fake `/admin/creators` stub; reuse the real `/admin/works` pattern. Decisions fire #18 emails. |
| 7 | Curator application | [#24](https://github.com/justinWaves/artistri/issues/24) | Fork of #22/#23; lighter questionnaire, no video. |

## Milestones

| Milestone | Delivers |
| --- | --- |
| **A** | Tickets 1–2 — email works; anyone can join as a Collector. |
| **B** | Tickets 3–5 — a maker can submit a full creator application. |
| **C** | Ticket 6 — applications can be reviewed and approved → Creator. |
| **D** | Ticket 7 — curator intake live. |

## Creator questionnaire (canonical field set)

Kept lean by design — welcoming, not a bureaucratic wall.

- **Practice medium** — music / visual / physical / food / events (mirrors the 5 launch verticals).
- **Practice, one line** — free text.
- **Routing question** — "Is the work you want to publish *originated by you*, or do you mostly recontextualize others' work?" (the Creator↔Curator fork, surfaced honestly).
- **Example work** — title, medium, artifact (image/audio via existing R2 pipeline), one-line "what is it".
- **Process video** — "how I made it", Cloudflare Stream upload, ~3–5 min cap.
- **Human-made attestation** — required checkbox with ToS teeth: "This work is substantially human-made."
- **Links** (optional) — site / socials for reviewer context.

Curator variant drops the process video + attestation, and swaps the
routing question for "What have you shaped — scenes, collections, a
point of view?".

## Security posture

- Turnstile on public signup + application submit.
- Reuse existing honeypot (`company` field pattern) + rate-limiting (`apps/web/lib/invite/rate-limit.ts`).
- Magic-link = built-in email verification; passwordless removes a leak surface.
- Applications RLS: applicant reads/writes **own** row; admins full access via `is_admin()`. Mirror `early_invite_requests` posture.
- Application media = private R2 prefix + signed access for review only; Stream playback signed / account-private.
- Human-made attestation gives real grounds for later removal of bad actors.

## Explicitly out of scope

- Venue application flow (fifth account type — later sprint).
- Payments / credits / Stripe.
- The real `accounts` + `account_memberships` tables (still forward-looking; this sprint promotes `profiles.role` as today). Design the applications flow so it *maps cleanly* onto accounts when that lands.
- Multi-work portfolios (one example work this sprint).
- Bulk / automated re-review, ML authenticity scoring.
- Migrating existing `early_invite_requests` leads into `applications`.

## Reference: existing infrastructure (reuse, don't rebuild)

- Auth actions: `apps/web/lib/auth/actions.ts` (`signInWithOtp`, `signInWithPassword`); callback `apps/web/app/auth/callback/route.ts`.
- Profile provisioning trigger: `handle_new_user()` in `supabase/migrations/0001_initial_schema.sql`.
- Waitlist + single-use invite codes: `early_invite_requests` (migrations `0004–0007`, `0015`, `0017`); admin surface `apps/web/app/(admin)/admin/invite-list/*`.
- **Real review-queue pattern to copy:** `apps/web/app/(admin)/admin/works/` (`page.tsx`, `works-review-actions.tsx`) + migration `0018` (`admin_review_note`, `admin_reviewed_at`).
- Creator conversion helper: `apps/web/lib/onboarding/actions.ts` (`completeCreatorOnboarding`) — role promotion + lead conversion logic to mirror.
- Media pipeline: `packages/media/src/{r2,upload-intents,signed-urls,constants}.ts`; route `apps/web/app/api/media/upload-intent/route.ts`; allow-list `apps/web/lib/media/upload-intent.ts` (`isUploadIntentAllowedType`).
- Stream env already present: `CLOUDFLARE_STREAM_*` (no code yet).
- Latest migration is `0018` → new work starts at `0019`.

## Doctrine guardrails (do not drift)

- Reviewer language is welcoming; declines are kind and reapply-friendly.
- No public counts, no gamification, no algorithmic "for you" anywhere in these surfaces.
- Warm palette + Ember Coral `#F35A62`; no new primitive styles outside `packages/ui` + design tokens.
- Never remove enum values; schema converges forward.
