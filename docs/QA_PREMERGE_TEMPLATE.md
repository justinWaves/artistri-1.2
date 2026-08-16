# QA — Pre-merge checklist (template)

> Manual smoke tests to run before merging any branch that touches
> auth, route protection, or the user-facing app shell into `main`.
> Pair with the automated `pnpm -w typecheck` + `pnpm -w build` runs
> documented in `docs/ROADMAP.md`.
>
> **How to use this template.** Copy it to
> `docs/QA_<BRANCH_OR_SPRINT>.md` for branches that need a focused
> checklist (admin migrations, auth refactors, role model changes,
> credits/Stripe wiring). Replace the placeholder sections with the
> behaviors specific to that branch; keep the prerequisites and the
> *Redirect-safety spot checks* section verbatim — those are
> evergreen.
>
> Estimated runtime: **~10 min** end-to-end. Don't skip the
> "expected" column — quietly-incorrect redirects are the most
> likely auth regression.

## Prerequisites

- A local checkout of the branch under test.
- `apps/web/.env.local` populated against the live (or a test)
  Supabase project.
- Two browser sessions (Chrome + Chrome Incognito works) so you
  can hold the **admin** session in one and a **non-admin signed-in
  user** session in the other without logging in/out repeatedly.
- `pnpm dev` running on `http://localhost:3000`.

## Test accounts

You'll want three distinct identities available:

| Identity              | How to obtain                                             |
| --------------------- | --------------------------------------------------------- |
| Anonymous             | Use a fresh incognito window — no sign-in.                |
| Non-admin signed-in   | Any normal `profiles.role = 'user'` account. The seed     |
|                       | data ships demo accounts; otherwise sign up via `/sign-in`|
|                       | (magic link).                                             |
| Admin                 | One of the seeded admins (`pnpm seed:admins`).            |

> **Do not reuse a shared "temporary" admin password during QA.**
> Each tester signs in as themselves with a unique credential. If
> you provisioned a temp password to bring an admin online, rotate
> it the moment QA completes.

---

## Route protection (template)

For every branch that touches auth or middleware, walk these
behaviors against each role. Fill in the specific routes your
branch affects in the "route" column.

### A. Anonymous → admin surface

- Visit the route in an incognito window.
- **Expected:** redirect to `/admin/sign-in?redirect=<original>`
  (URL-encoded). Never the consumer gateway, never a flash of
  admin chrome.

### B. Anonymous → consumer-protected surface

- Visit the route in an incognito window.
- **Expected:** redirect to `/?redirect=<original>` (consumer
  gateway). Never `/admin/sign-in`. Never a flash of authenticated
  chrome.

### C. Admin signs in at `/admin/sign-in`

- From the page above, sign in with admin credentials.
- **Expected:** redirected to `/admin` (or to the `?redirect=`
  target if one was preserved through the form).

### D. Non-admin signed-in → admin surface

- In a tab signed in as a `user`-role profile, visit the route.
- **Expected:** redirected to `/unauthorized` (calm copy + lane
  buttons). No flash of admin chrome.

### E. Signed-in profile → workspace surface

- In a tab signed in as the role under test, visit each
  `/app/<route>` the branch touches.
- **Expected:** the canonical `AppShell` renders (sidebar +
  topbar + main). Role-appropriate nav items are present. No
  cross-role nav bleeds in. No private data visible to the wrong
  role.

---

## Public surfaces

### Root `/` still renders the polished public entry

- Visit `http://localhost:3000/` in an incognito window.
- **Expected:** the consumer auth gateway (left panel: editorial
  sign-in; right panel: product-promise + content vertical tags +
  maker scene). No raw fonts, no missing assets, dark-mode classes
  resolve correctly.
- **Expected:** the `Artistrí` wordmark and pathway cards behave
  exactly as in `main` — this branch must not have visually
  regressed the landing page.

### Landing-page card links

Verify each public landing entry links to the right surface:

| Card label | Expected `href`                                     |
| ---------- | --------------------------------------------------- |
| Collector  | `/signup`                                           |
| Creator    | `/apply` (canonical) — `/apply/creator` also works  |
|            | as an alias and 308-redirects to `/apply`.          |
| Curator    | `/apply/curator`                                    |
| Venue      | `/apply/venue`                                      |

### `/unauthorized`

- Visit `http://localhost:3000/unauthorized` directly (or trigger
  it by signing in as a non-admin and hitting `/admin`).
- **Expected:** "That workspace is not open to your account"
  page renders calmly with reapply lane buttons plus a wordmark
  back to `/`. No redirect chain.

### Light / dark mode parity

- On `/`, toggle the theme via the public footer / settings
  control. The brand panel, form, and pathway cards all respond.
- In `/app/*`, switch theme via `More → Appearance`. The
  sidebar / mobile bottom nav / top bar all switch.
- **Expected:** no flashes of unstyled content; no theme-only
  colours bleed across mode boundaries.

---

## Redirect-safety spot checks (evergreen — do not delete)

These exercise `lib/auth/safe-redirect.ts` (the single source of
truth for `?redirect=` parsing). All four cases should fall back
to a safe internal destination — **never** route the browser to
the malicious target.

### S1. External absolute URL

- Visit `http://localhost:3000/?redirect=https://example.com`.
- **Expected (anonymous):** the gateway renders, but the form's
  hidden `redirect` field is empty. After sign-in, redirect
  resolves to `/app/discover` (or the role-aware default), **not**
  `https://example.com`.
- **Expected (already-signed-in):** server bounces you to the
  role-aware default, **not** `https://example.com`.

### S2. Protocol-relative URL

- Visit `http://localhost:3000/?redirect=//evil.com`.
- **Expected:** identical to S1. The leading `//` must be
  rejected (`isSafeInternalRedirect` requires `startsWith('/')`
  AND `!startsWith('//')`).

### S3. `javascript:` URL

- Visit
  `http://localhost:3000/?redirect=javascript:alert(1)`.
- **Expected:** identical to S1. The form never receives the
  payload; even if it did, the Zod schema in
  `lib/auth/actions.ts` rejects it because it does not start with
  `/`. Confirm no alert dialog ever fires.

### S4. Direct POST bypass attempt

- (Optional, requires `curl` or Postman.) POST to the root sign-in
  server action with form data
  `email=admin@example.com&password=x&redirect=//evil.com`.
- **Expected:** the action treats `redirect` as `undefined` and
  applies the role-aware default. There is no path through the
  Zod schema that hands `//evil.com` to `redirect()`. (This case
  is the reason we hardened the Zod preprocessor — the page-level
  prop strip is defence in depth, not the only line of defence.)

---

## Branch-specific checklist (fill in per sprint)

Use this section as a stub for branch-specific behaviors. Examples
of past pre-merge sweeps that filled this section:

- **M4 (Auth + dashboard shell):** anonymous → `/admin`,
  non-admin → `/collector` / `/curator` / `/venue`, admin sign-in
  surface, dashboard shell parity across roles.
- **M4.5 (Channel + App Shell Refinement):** Channel filters,
  Work Viewer snap, More menu backdrop coverage (sidebar stays
  sharp; topbar stays sharp on mobile), sidebar rail icon
  alignment, animated wordmark in dark mode only, `container-page`
  applied on all `/app/*` routes that aren't full-bleed.

---

## Wrap-up

- Confirm `pnpm -w typecheck` and `pnpm -w lint` are clean.
- Confirm `pnpm -w build` succeeds for `apps/web`.
- Confirm no `console.error` or hydration warnings during smoke.
- If the branch touches Supabase migrations, confirm
  `supabase db push --linked` ran successfully and the new tables
  are visible in Supabase Studio + via `select` from a fresh
  server-side query (see
  [`SUPABASE_MIGRATIONS.md`](./SUPABASE_MIGRATIONS.md) for the
  `PGRST205` recovery procedure).
- File any deferred work as TODOs in the relevant
  `docs/ROADMAP.md` milestone, not as inline `TODO(branch)`
  markers in code.
