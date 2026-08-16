# Application process video — Cloudflare Stream integration

Labels: enhancement, media, infra

Branch: `feat/application-video-stream`

Brief: `docs/briefs/signup-onboarding-sprint.md` (ticket 4)

## Summary

The creator application requires a "how I made it" process video — the
core human-made authenticity signal. Product decision is **native
Cloudflare Stream upload**, not an external link. The `CLOUDFLARE_STREAM_*`
env creds already exist but there is **no Stream code anywhere**. This
ticket builds direct-from-browser upload (server-minted one-time URL),
persists the Stream UID on the application, and provides **signed,
account-private playback** for the admin review UI (ticket 6).

## Product decisions (locked)

- **Native Cloudflare Stream**, direct browser → Stream via a one-time upload URL minted server-side.
- **Length cap ~3–5 min** enforced via Stream constraints + UI guidance.
- **Private playback** — signed URLs / account-private; application videos are never public.
- Writes into the polymorphic `applications.video_stream_uid` from ticket 3. The `video_external_url` fallback stays available if Stream is unavailable in an environment.

## Scope

### 1. Stream client (`packages/media/src/stream.ts`)
- `getStreamConfig()` reading `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_STREAM_*` (token, and signing key if used).
- `createDirectUpload({ maxDurationSeconds, meta })` → returns `{ uploadURL, uid }` from the Stream Direct Creator Upload API.
- `getSignedPlaybackToken(uid)` (or signed HLS/iframe URL) for private review playback.
- `deleteStreamVideo(uid)` for cleanup on re-upload / abandoned drafts.

### 2. Upload route/action
- `apps/web/app/api/media/stream-upload-intent/route.ts` (or a server action): auth-guarded, verifies the caller owns an editable `application_id`, mints the one-time URL with the duration cap, stores `video_stream_uid` on the draft (replacing + deleting any prior UID).
- Client uploads directly to `uploadURL` (tus or simple PUT per Stream docs) with a progress UI.

### 3. Signed playback for review
- Server helper the admin review surface (ticket 6) calls to get a private playback URL/token for a given `uid`. Never expose account tokens client-side.

### 4. Env + docs
- Document required `CLOUDFLARE_STREAM_*` vars (token + signing key) in `docs/ENVIRONMENT.md`; confirm they're set in Vercel prod (like the R2 WS0 blocker in the creator-pipeline sprint).

## Out of scope

- Public/consumer video playback (works hero video, Channel video) — separate future work.
- Transcoding / thumbnail customization beyond Stream defaults.
- The application form UI (ticket 5) and review UI (ticket 6) — this ticket provides the client/server primitives they consume.

## Relevant files

- `packages/media/src/stream.ts` (new)
- `apps/web/app/api/media/stream-upload-intent/route.ts` (new) or `apps/web/lib/applications/video.ts`
- `apps/web/lib/applications/actions.ts` (from ticket 3 — store/replace UID)
- `docs/ENVIRONMENT.md`

## Acceptance criteria

- An applicant can upload a process video directly to Cloudflare Stream from the browser; the resulting `uid` is persisted on their application draft.
- Re-uploading replaces and deletes the prior Stream video (no orphans).
- Duration cap is enforced; oversized/too-long uploads are rejected with a clear message.
- Admin-side signed playback plays the private video without exposing account credentials; the video is not publicly accessible by UID alone.
- `CLOUDFLARE_STREAM_*` requirements documented in `docs/ENVIRONMENT.md`.
- `pnpm typecheck && pnpm lint && pnpm test && pnpm build` all pass.
