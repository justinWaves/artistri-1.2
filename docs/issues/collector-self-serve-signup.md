# Collector self-serve signup — open the front door

Labels: enhancement, auth, onboarding

Branch: `feat/collector-self-serve-signup`

Brief: `docs/briefs/signup-onboarding-sprint.md` (ticket 2)

## Summary

Collector signup is currently a coming-soon gateway funneling into the
`/invite` waitlist. Product decision: **open it fully, self-serve.** Every
authenticated human already becomes a Collector via the `handle_new_user`
trigger, so this ticket is about the *front door*: a real public signup
form, passwordless-first, protected by Cloudflare Turnstile.

## Product decisions (locked)

- **Fully open** — no invite gate for collectors.
- **Passwordless magic-link is the primary path**; password is a secondary option (the consumer gateway currently leads with password — flip that emphasis).
- **Cloudflare Turnstile** guards the public form (we're already on Cloudflare); keep the existing honeypot + rate-limit patterns as defense-in-depth.
- Magic-link *is* email verification — no separate confirm step needed.

## Scope

### 1. Public signup surface
- Convert `/signup/collector` (and the collector card on `/signup`) from `ComingSoonGateway` into a real signup form.
- Form: email (magic-link) primary; "use a password instead" secondary reveal.
- On submit → existing `signInWithOtp({ shouldCreateUser: true })` in `apps/web/lib/auth/actions.ts`; callback already handled by `apps/web/app/auth/callback/route.ts`.
- Update `docs/ACCOUNT_TYPES.md` collector rows (currently document the coming-soon → `/invite` posture).

### 2. Turnstile
- Add Turnstile widget + server-side verification helper (`apps/web/lib/security/turnstile.ts`) called by the signup server action before touching auth.
- Env: `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` → `.env.example` + `docs/ENVIRONMENT.md`.
- Reuse honeypot + `apps/web/lib/invite/rate-limit.ts`.

### 3. Welcome email
- On first successful collector provisioning, send `CollectorWelcome` (from ticket 1). Gate on "new profile" so re-logins don't re-send.

### 4. Copy + landing
- Landing promise stays "Collect original work." (per `ACCOUNT_TYPES.md`).
- Keep `/apply/*` and `/invite` intact — creators/curators still apply.

## Out of scope

- Creator/curator/venue signup (those apply; separate tickets).
- Social / OAuth providers.
- Profile-completion onboarding wizard (collector is usable immediately).
- Retiring `early_invite_requests` — the waitlist stays for the apply flows.

## Relevant files

- `apps/web/app/signup/page.tsx`, `apps/web/app/signup/collector/*`
- `apps/web/components/landing/auth-form.tsx`, `coming-soon-gateway.tsx`
- `apps/web/lib/auth/actions.ts`
- `apps/web/lib/security/turnstile.ts` (new)
- `apps/web/lib/invite/rate-limit.ts` (reuse)
- `.env.example`, `docs/ENVIRONMENT.md`, `docs/ACCOUNT_TYPES.md`

## Acceptance criteria

- A brand-new visitor can create a Collector account self-serve via magic-link and land authenticated in `/app/*`, with no invite code.
- Password signup works as a secondary option.
- Turnstile blocks automated submissions; honeypot + rate-limit still active.
- `CollectorWelcome` sends once on first provisioning, not on re-login.
- `docs/ACCOUNT_TYPES.md` reflects open collector signup.
- `pnpm typecheck && pnpm lint && pnpm test && pnpm build` all pass.
