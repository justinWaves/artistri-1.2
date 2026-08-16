# Creator pipeline sprint — M5 content loop

> **Sprint goal:** A real person can redeem an invite code → become a
> creator → author a work → submit → admin approves → work appears live
> on the Channel.
>
> **Status:** Planning locked 2026-07. Issues tracked on GitHub with
> label `sprint:creator-pipeline`.

## Locked decisions

| Decision | Choice |
| --- | --- |
| Sprint priority | Content pipeline first (not polish-first) |
| Creator access | Invite-gated self-serve onboarding |
| Invite codes | Per-row on `early_invite_requests`, email-bound, single-use |
| Publish flow | Creator submits → admin reviews → `published` |
| Hero media | Image hero now (cover → `hero_media_*`); video deferred |
| Commerce | Out of scope — no Stripe charging |

## End-to-end happy path

```
/invite (lead captured)
  → admin: Send invite (code minted, status → invited)
  → /signup?invite=CODE (email must match lead)
  → auth → /app/onboarding (creators row created)
  → lead → converted + converted_profile_id
  → /app/create (draft + cover + snippet + journey note)
  → Publish (status → submitted)
  → /admin/works approve (status → published, published_at set)
  → live on /app/discover + /app/channel/[slug]
```

## Workstreams

### WS0 — Ops: R2 production env (blocker)

Confirm in Vercel production:

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_R2_ACCESS_KEY_ID`
- `CLOUDFLARE_R2_SECRET_ACCESS_KEY`
- `CLOUDFLARE_R2_BUCKET_MEDIA`
- `CLOUDFLARE_R2_PUBLIC_BASE_URL`

Without these, `/api/media/upload-intent` returns 503 and covers never
render publicly.

### WS1 — Media pipeline fixes

- Lift `image`-only guard in `/api/media/upload-intent` to allow `audio`
  (snippet upload is currently blocked).
- In `attachCover`, also set `hero_media_url` + `hero_media_type='image'`.
- Video uploads remain blocked.

**Files:** `apps/web/app/api/media/upload-intent/route.ts`,
`apps/web/lib/works/actions.ts` (`attachCover`).

### WS2 — Invite code system (migration 0017)

Add to `early_invite_requests`:

- `invite_code` (unique, nullable until issued)
- `invite_code_issued_at`
- `invite_code_redeemed_at`
- `invite_code_revoked_at`

Admin invite list:

- Replace bare "Mark invited" with **Send invite** (mint code + flip
  status + stamp `invited_at` via existing trigger).
- Surface copyable code + link `/signup?invite=CODE`.
- **Resend** / **Revoke** actions.

Server helpers:

- Generate unguessable single-use codes.
- Validate: exists, not revoked, not redeemed, email matches lead.

### WS3 — Self-serve creator onboarding

- New `/app/onboarding` + server action.
- Requires valid creator invite code (email-bound).
- Creates `creators` row → `auth.creator_id` resolves.
- Atomically converts lead: `status → converted`, sets
  `converted_profile_id`, `converted_at`, `invite_code_redeemed_at`.
- Repoint `/app/works` + `/app/create` "Start creator setup" links.
- Retire legacy `(creator)` group once onboarding ships.

### WS4 — Admin work review

Rebuild `/admin/works` from static stub:

- Queue `submitted` works with preview (cover, snippet, story, journey).
- Actions: **Approve** → `published` + `published_at`, **Request changes**
  → `draft` + note, **Feature** → `featured`, **Remove**.
- Admin-only server actions + revalidation of `/app/discover`.

### WS5 — Channel polish (thin)

- Empty/low-content states on Channel.
- Verify image hero across aspect ratios.
- Mobile layout pass — no feature additions.

### WS6 — E2E QA + real creators

Walk full loop with 1–2 real creators from Lauren's network. Document
results in issue comments.

## Explicitly out of scope

- Vertical video hero authoring
- Stripe / credit charging
- Journey editor (multi-block)
- Email automation for invite sends (manual copy link for now)
- Bulk invite send (future; data layer supports it)

## Milestones

| Milestone | Delivers |
| --- | --- |
| **A** | WS0–WS3 — invited creator can sign up and author a work |
| **B** | WS4 — work can go live via admin approval |
| **C** | WS5–WS6 — polish + real creators onboarded |

## Reference: existing infrastructure

- Invite list admin: `/admin/invite-list` (status lifecycle already works)
- Create form: `/app/create` + `CreateWorkForm` (draft/upload/publish wired)
- Channel: `/app/discover` (shows `published`/`featured` only)
- Publish today sets `submitted` — **does not reach Channel without WS4**
