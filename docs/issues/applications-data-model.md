# Applications data model + application-scoped uploads

Labels: enhancement, schema, media

Branch: `feat/applications-data-model`

Brief: `docs/briefs/signup-onboarding-sprint.md` (ticket 3)

## Summary

Creator/curator applications are a richer object than a waitlist lead:
structured questionnaire answers, media attachments, a decision, a
reviewer, and an audit trail. This ticket adds the `applications` table
(migration `0019`), its RLS, the Zod schema, and an **application-scoped
upload path** so a logged-in Collector (not yet a creator) can attach an
example work. Video is a polymorphic field wired for real in ticket 4.

## Product decisions (locked)

- **New `applications` table**, distinct from `early_invite_requests` (keep the lightweight lead table clean); nullable FK back to a lead for attribution.
- **Applicant applies as a logged-in Collector** → uploads scope to `application_id` under a private prefix; no anonymous-upload surface.
- **Video reference is polymorphic**: `video_stream_uid` (Cloudflare Stream) OR `video_external_url` — so a Stream stall never blocks the flow.
- **One example work** per application this sprint.

## Scope

### 1. Migration `0019_applications.sql`
- Enum `application_type` = `creator | curator` (converges forward; venue later — additive).
- Enum `application_status` = `draft | submitted | needs_more_info | approved | rerouted_curator | declined`.
- Table `public.applications`:
  - `id`, `profile_id` (FK profiles, the applicant), `type` (application_type), `status` (default `draft`).
  - Questionnaire: `practice_medium` (reuse/mirror work medium enum), `practice_summary`, `originates_work` (bool — the routing answer), `human_made_attested` (bool), `links` (jsonb/text[]).
  - Example work: `work_title`, `work_medium`, `work_summary`, `work_media_asset_id` (FK media_assets).
  - Video: `video_stream_uid` (text, null), `video_external_url` (text, null).
  - Review: `admin_review_note`, `reviewed_by` (FK profiles), `reviewed_at`, decision timestamps per status (mirror the `early_invite_requests` auto-stamp trigger pattern).
  - `lead_id` (FK early_invite_requests, nullable), `created_at`, `updated_at`.
  - Constraint: one active (`draft`/`submitted`/`needs_more_info`) application per `(profile_id, type)`.
- **RLS:** applicant can `select`/`insert`/`update` **own** row while in an editable status; admins full access via `is_admin()`. No anon policy. Mirror `early_invite_requests` posture.
- Status-transition trigger to stamp `submitted_at` / `reviewed_at` etc.

### 2. Zod schema + types
- `packages/schemas` (or `apps/web/lib/applications/schema.ts`): application create/update + status enums. Unit-test the schema + any transition guard.
- Mirror enums into `@artistri/product-types` if that's where account/medium types already live.

### 3. Application-scoped uploads (image/audio)
- The current `/api/media/upload-intent` hard-requires `auth.creator_id` — applicants don't have one. Add an **application-scoped intent**: accept `application_id`, verify the caller owns that application and it's editable, write the `media_assets` row with `visibility='private'` under a private prefix, no `creator_id`.
- Extend `isUploadIntentAllowedType` / `MEDIA_PREFIXES` as needed for an `application` context. Keep video routed to Stream (ticket 4) — image/audio only here.

### 4. Draft server actions
- `createApplicationDraft`, `updateApplicationDraft`, `attachApplicationWork` (server actions, re-guard ownership). No submit yet — form + submit live in tickets 5/7.

## Out of scope

- The application *form UI* (ticket 5 creator / 7 curator).
- Cloudflare Stream upload code (ticket 4) — just the schema field here.
- Admin review UI (ticket 6).
- Migrating existing leads into applications.

## Relevant files

- `supabase/migrations/0019_applications.sql` (new)
- `packages/schemas/*` or `apps/web/lib/applications/schema.ts` (new)
- `apps/web/lib/applications/actions.ts` (new)
- `apps/web/app/api/media/upload-intent/route.ts`, `apps/web/lib/media/upload-intent.ts`
- `packages/media/src/{constants,upload-intents}.ts`

## Acceptance criteria

- `applications` exists with the enums, columns, constraint, and RLS above; migration is additive + re-runnable.
- A logged-in Collector can create/update a draft application and attach an image/audio example work scoped to `application_id`; a different user cannot read or write it (RLS-enforced).
- Video field is present and polymorphic (`video_stream_uid` | `video_external_url`).
- Zod schema + any transition guard are unit-tested.
- `pnpm typecheck && pnpm lint && pnpm test && pnpm build` all pass.
