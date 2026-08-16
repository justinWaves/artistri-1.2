# Email infrastructure — Resend + React Email + Supabase SMTP

Labels: enhancement, infra, email

Branch: `feat/email-infra-resend`

Brief: `docs/briefs/signup-onboarding-sprint.md` (ticket 1)

## Summary

The app sends **zero** transactional email today — invite codes are
delivered by admins copy-pasting a link. This ticket stands up the email
layer the whole signup/onboarding sprint depends on: a Resend client, a
React Email template package, a typed `sendEmail()` helper, and Supabase
auth SMTP routed through Resend so *every* email (auth magic-links +
application lifecycle) is branded and comes from one sender.

Nothing downstream (collector welcome, application confirmations, admin
notifications, approval emails) can ship without this.

## Product decisions (locked)

- **Provider: Resend + React Email.** Modern DX, JSX templates, first-class Next.js support.
- **One sender identity.** Supabase auth SMTP points at Resend so magic-link mail is branded too — no split between "auth email looks like Supabase" and "our email looks like us".
- **Templates are code**, not the Supabase dashboard, wherever we control the send (dashboard templates only for the auth mails Supabase itself triggers).

## Scope

### 1. Package + client
- New `packages/email` (or `apps/web/lib/email/` if we want to keep it app-local — prefer a package for reuse). Exports:
  - `getResendClient()` reading `RESEND_API_KEY`.
  - `sendEmail({ to, template, props })` — typed dispatcher; no-ops with a warn in dev if key absent (never throws on missing config).
- Add `resend` + `@react-email/components` deps. Update `.cursor/environment.json` if install changes.

### 2. Templates (React Email)
Ship the templates this sprint needs as typed components:
- `CollectorWelcome`
- `ApplicationReceived`
- `AdminNewApplication`
- `ApplicationApproved`
- `ApplicationRerouted`
- `ApplicationNeedsMoreInfo`
- `ApplicationDeclined`

Shared layout: warm palette, Ember Coral `#F35A62` accent, single-voice
typography, plain and human copy (no "monetize/10x" language). All
links absolute via `NEXT_PUBLIC_APP_URL`.

### 3. Supabase auth SMTP
- Configure Supabase project SMTP to use Resend (dashboard / config — document exact steps in `docs/ENVIRONMENT.md`).
- Update the hosted magic-link / confirmation template to match brand.
- This is an ops step; capture it in docs so it's reproducible across environments.

### 4. Env + docs
- Add to `.env.example` + `docs/ENVIRONMENT.md`: `RESEND_API_KEY`, `EMAIL_FROM` (e.g. `Artistrí <hello@artistriapp.com>`), confirm `NEXT_PUBLIC_APP_URL`.
- Note the Resend domain-verification (SPF/DKIM) requirement.

### 5. Tests
- Unit-test the `sendEmail` dispatcher's template resolution + prop typing and the missing-key no-op path. Do not test actual delivery.

## Out of scope

- Application lifecycle *triggers* (those live in tickets 5/6 and just call `sendEmail`).
- Digest / marketing / broadcast email.
- Retry queue / webhook handling for bounces (log only for now).

## Relevant files

- `packages/email/` (new) or `apps/web/lib/email/` (new)
- `.env.example`, `docs/ENVIRONMENT.md`
- `.cursor/environment.json` (if deps change)

## Acceptance criteria

- `sendEmail()` sends a real branded email via Resend in a configured environment; no-ops safely (with warn) when unconfigured.
- All seven templates render with correct branding and absolute links.
- Supabase auth magic-link mail is delivered via Resend and on-brand; steps documented in `docs/ENVIRONMENT.md`.
- New env vars documented in `.env.example` + `docs/ENVIRONMENT.md`.
- `pnpm typecheck && pnpm lint && pnpm test && pnpm build` all pass.
