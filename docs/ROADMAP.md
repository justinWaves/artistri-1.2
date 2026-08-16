# Roadmap — Artistrí

A staged plan from the current skeleton to a usable invite-only product, then to public beta and a creator companion app. We deliberately avoid building anything that doesn't belong to the current phase.

> **Re-baselined 2026-06-03** after the Channel MVP and App Shell
> Refinement sprints landed. Status snapshots below reflect the
> state of `main` as of commit `4a15211`.

## Milestone status snapshot

| Milestone | Theme | Status |
|---|---|---|
| 1 | Repo skeleton + Phase 0 foundation | ✅ done |
| 2 | Visual design system upgrade + auth gateway | ✅ done |
| 3 | Design system + product architecture lock | ✅ done |
| 4 | Auth roles + dashboard shell + account model migration | ✅ shipped (account model converged via a different path — see M4 notes) |
| **4.5** | **Channel MVP + App Shell Refinement** | **✅ shipped** (this sprint, 2026-06) |
| 5 | Creator / collector / curator / venue portals | 🟡 partial — workspace surfaces live, deep portal flows pending |
| 6 | Journey + library primitives | 🟡 partial — Journey schema + viewer strip shipped, editor pending |
| 7 | Commerce / credits / downloads | 🟡 scaffold — credits chip + tables exist, Stripe wiring pending |

---

## Milestone 3 — Design System + Product Architecture Lock

Status: ✅ shipped.

**Outcome:** The repo has a single, canonical brand surface. New
pages cannot accidentally invent a parallel design system because
the tokens, primitives, types, and docs all converge in named
packages.

- [x] Canonical docs: `PRODUCT_DOCTRINE.md`, `ACCOUNT_TYPES.md`, `PRODUCT_ARCHITECTURE.md`, `STORYBOOK.md`.
- [x] `packages/design-tokens` hardened with Ember Coral / Sonic Violet / Mint Signal accents and the `--radius-card`, `--shadow-soft` family.
- [x] Web app integrates canonical CSS variables (additive — legacy red retained until existing surfaces migrate).
- [x] `packages/ui` shipped with Button, Input, Badge, Surface, Card, Wordmark, AccountTypeCard, WorkCard, JourneyCard, EmptyState.
- [x] `packages/product-types` defines forward-safe `Account`, `Work`, `Journey`, `Commerce`, `Venue` shapes.
- [x] `apps/storybook` runs against the canonical tokens; BrandTokens MDX page documents the system.
- [x] `supabase/migrations_drafts/0002_account_model_proposal.sql` drafted (proposal only — not applied).

> **The rule going forward:** No production page introduces new
> primitive visual styles that are not represented in
> `packages/design-tokens` or `packages/ui`.

---

## Milestone 4 — Auth roles + dashboard shell

Status: ✅ shipped. Account-model migration did **not** converge on
the original `0002_account_model_proposal.sql` draft (that draft was
retired). The live schema took a different path — see migrations
`0008–0014` and the M4.5 sprint below.

**Outcome:** Five-role surface (collector, creator, curator, venue,
admin) with shared chrome and protected routes. Admin sign-in works
end-to-end.

- [x] `DashboardRole` (5-way) projection in `@artistri/auth/dashboard` + helpers (`isDashboardRole`, `getDefaultDashboardPath`, `normalizeRole`, `canAccessDashboard`, `canAccessAdminDashboard`).
- [x] Server route guards in `apps/web/lib/auth/dashboard.ts` (`requireAuthenticated`, `requireAdmin`, `requireDashboardRole`, `resolvePostSignInRedirect`).
- [x] Middleware gates `/admin`, `/creator`, and the new `/app/*` routes.
- [x] `/unauthorized` page (calm, with reapply lanes).
- [x] `/apply/creator` redirect alias to `/apply`.
- [x] Dedicated `/admin/sign-in` route + admin seed script (`pnpm seed:admins`).

> The legacy `<DashboardShell>` and `(dashboard)` route group
> (`/collector`, `/curator`, `/venue` placeholders) shipped with
> M4 and were superseded by `AppShell` + `/app/*` in M4.5; the
> orphaned files have since been deleted. `AppShell` and `/app/*`
> were themselves later retired — see the M4.5 entry below and
> the "Auth surfaces" route table.

## Milestone 4.5 — Channel MVP + App Shell Refinement

Status: ✅ shipped (2026-06, commit `4a15211`).

**Outcome:** The authenticated app stops feeling like a dashboard
scaffold and starts feeling like a commercial product shell. The
Channel — Artistrí's editorial discovery surface — is the first
real product object inside it.

### Channel MVP

- [x] `/app/discover` Channel with gallery layout, `Newest / Popular / Local` discovery filters, `Music / Visual Art / Physical Art / Food / Events` content-vertical filters.
- [x] `(channel)` route group with full-screen Work Viewer at `/app/channel/[workSlug]`.
- [x] Work Viewer: bottom overlay, music snippet player, Journey strip, explicit `…` Not-interested menu.
- [x] Save / Collect data model: `saved_count` denorm + trigger (`0009`), `collected_works` (`0011`), `work_signals` taste table (`0012`).
- [x] Music snippet columns on `works` (`0010`); server resolves public URL from `object_key` on read.
- [x] Journey schema (`0013`) — vertical clips / photos / text attached to a work.
- [x] Credits chip in topbar (visual scaffold only); `profiles.credits_balance` (`0014`).
- [x] `/app/wallet` placeholder.
- [x] `ContentVerticalTag` primitive in `@artistri/ui` driven by `CONTENT_VERTICALS` in `@artistri/product-types`.

### App Shell Refinement

- [x] Dark-first palette swap to warm-near-black (hue 24). Plum-leaning system retired.
- [x] `AppShell` + `AppSidebar` + `AppTopBar` + `AppMobileNav` replace `DashboardShell`.
- [x] Responsive sidebar: rail at `lg`, labeled at `xl`, hover/focus-within expansion. Stable `pl-[17px]` icon anchor — icons never shift.
- [x] Animated brand-gradient wordmark in app sidebar (dark mode only); opacity crossfade between icon and wordmark.
- [x] `More` menu: sidebar popover + portalled mobile sheet. Theme-aware `bg-parchment/65 backdrop-blur-md` overlay. Sidebar and topbar stay sharp while the menu is open.
- [x] Global `max-w-wide` removed from `AppShell`; each page owns its own width via `container-page`.
- [x] Nav simplified per role; "Discover" relabeled to "Channel"; appearance controls moved into `More`.

### Polish shipped alongside

- [x] Toast restyle (centered content, content-hugging width, role-tinted icon badge).
- [x] Dark-mode contrast fixes on filter chips and `CreditsChip`.

## Milestone 5 — Creator / collector / curator / venue portals

Status: 🟡 partial. Workspace surfaces exist under `/app/*` for
every role; deep portal flows are still in progress.

### Shipped

- [x] Collector workspace: `/app/discover` (Channel), `/app/collection`, `/app/collection/saved`, `/app/profile`, `/app/wallet`, `/app/settings`.
- [x] Creator workspace: `CreateWorkForm` (`/app/create-work`), `/app/work/[workSlug]`.
- [x] Curator workspace: `CreateSetForm` (`/app/create-set`), `/app/sets`.
- [x] Venue workspace: `/app/events`, `/app/programming`.

### Pending

- [ ] Creator portal deep flows: release planning, journey editor, public creator page.
- [ ] Collector portal: collection sub-shelves, hidden-works management surface.
- [ ] Curator portal: published collections with contextual notes, curator credit on the Channel.
- [ ] Venue portal: events CRUD, lineup management, ticket scaffolding.

## Milestone 6 — Journey + library primitives

Status: 🟡 partial.

### Shipped

- [x] Journey schema (`supabase/migrations/0013_journeys.sql`) — table + RLS.
- [x] Journey rendering inside the Work Viewer (`WorkViewerJourneyStrip`).
- [x] Library save → `saved_works`; collect → `collected_works`; suppression → `work_signals`.

### Pending

- [ ] Journey editor UI (text + image + video + quote + release_note blocks).
- [ ] Long-form public Journey reader (outside the viewer overlay).
- [ ] Public collector profile (opt-in) with library highlights.
- [ ] Sub-collection assignment within the library.

## Milestone 7 — Commerce / credits / downloads

Status: 🟡 scaffold.

### Shipped (scaffold only — no charging yet)

- [x] `CreditsChip` in topbar reads `profiles.credits_balance`.
- [x] `credits_balance` column (`0014`).
- [x] `collected_works` table (`0011`) — distinct from `saved_works`; semantics for "spent a credit / supported the creator".

### Pending

- [ ] Credits purchase flow via Stripe payment intent.
- [ ] Editions CRUD per Work + admin approval before `is_active`.
- [ ] DownloadEntitlement + signed download path.
- [ ] Stripe webhooks for refunds + disputes.
- [ ] Credits-per-collect debit + receipt UX.

---

## Phase 0 — Repo skeleton (current)

Status: ✅ initial cut shipped.

**Outcome:** `pnpm install` works. `pnpm dev:web` boots the marketing landing, discovery, and a sample work page using seeded demo data. `pnpm dev:mobile` boots the Expo shell and proves shared-package imports compile on RN. `supabase db reset` applies the schema cleanly.

- [x] Monorepo with pnpm + Turborepo
- [x] Shared packages: schemas, types, auth, db, media, analytics, design-tokens, api, config
- [x] Next.js 15 App Router web app with public / creator / admin route groups
- [x] Expo Router mobile shell
- [x] Supabase migration with RLS, enums, indexes
- [x] Seed data
- [x] Stub API routes for media + Stripe
- [x] docs/

## Phase 1 — Private creator MVP

**Outcome:** A handful of curated creators can sign in, build a profile, draft a work, submit it, and see admins approve it. Public-facing routes serve real DB data. No commerce yet.

- [x] Magic-link sign-in (Supabase OTP) at `/sign-in`.
- [x] Root route refactored into app-entry login gateway (`/`). Old marketing tour preserved at `/welcome`.
- [x] Email + password sign-in wired via `signInWithPassword` server action.
- [ ] Wire `getSupabaseServer()` everywhere; remove demo data fallbacks.
- [ ] Implement Server Actions for `CreatorOnboardingInputSchema` and `WorkDraftInputSchema`.
- [ ] Generate `database.types.ts` from the live project; tighten queries.
- [ ] Real password reset flow at `/forgot-password` (currently routes to magic link).
- [ ] Real collector signup at `/signup` (currently a "soon" placeholder).
- [ ] Real venue intake at `/apply/venue` (currently a "soon" placeholder).
- [ ] Email allowlist / invite codes for first private creator cohort.
- [ ] R2 wiring: implement `/api/media/upload-intent` end-to-end, including `media_assets` insert + post-upload public URL setting.
- [ ] Admin approval flows (creator + work) with audit log entries.
- [ ] Featured collections rendered on home + discovery.
- [ ] PostHog adapter wired in `apps/web/lib/analytics.ts`.

### Auth surfaces — current state

| Route               | State           | Notes                                                                                                          |
| ------------------- | --------------- | -------------------------------------------------------------------------------------------------------------- |
| `/`                 | ✅ live          | Root auth gateway. Email + password sign-in, role-aware redirect.                                              |
| `/sign-in`          | ✅ live          | Magic-link surface. Linked from gateway as "no password yet?" path.                                            |
| `/auth/callback`    | ✅ live          | Exchanges Supabase OTP code for a session + applies redirect.                                                  |
| `/signup`           | 🟡 placeholder  | "Collector accounts opening soon." TODO: real signup flow.                                                     |
| `/forgot-password`  | 🟡 placeholder  | Routes user to magic-link. TODO: real reset via `resetPasswordForEmail`.                                       |
| `/apply`            | ✅ live          | Creator application landing.                                                                                   |
| `/apply/creator`    | ✅ live          | Redirect alias for `/apply`.                                                                                   |
| `/apply/curator`    | ✅ live          | Editorial intake (email-first, no automated form yet).                                                         |
| `/apply/venue`      | 🟡 placeholder  | "Venue applications opening soon." TODO: real intake.                                                          |
| `/admin`            | ✅ live          | Admin overview. Protected by `canAccessAdminDashboard`.                                                        |
| `/admin/sign-in`    | ✅ live          | Back-of-house gateway. Unauth `/admin/*` traffic bounces here, not `/`.                                        |
| `/creator`          | ✅ live          | Creator portal. Protected by `CREATOR_ROLES`.                                                                  |
| `/app/*`            | ✅ live          | Retired. The authenticated dashboard was removed; every `/app/*` path (including deep links) now renders a "Coming soon" fallback. |
| `/unauthorized`     | ✅ live          | Reached when a signed-in profile lacks the role for a workspace.                                               |
| `/careers`          | 🟡 placeholder  | "Roles open soon." Linked from `/admin/sign-in`.                                                               |

## Phase 2 — Commerce MVP

**Outcome:** A buyer can purchase a digital edition with Stripe Checkout and download the bundle via a signed URL.

- [ ] Editions CRUD in the creator portal (with admin approval before `is_active`).
- [ ] `/api/stripe/checkout` end-to-end with `client_reference_id` linking to a pending purchase.
- [ ] Stripe webhook: `checkout.session.completed`, `charge.refunded`, `charge.dispute.created`.
- [ ] `/api/media/signed-download` enforces entitlements + download counts.
- [ ] Receipt page + buyer "library" route under `/library`.
- [ ] Stripe tax + simple invoice rendering.
- [ ] Cloudflare Stream upload for one process clip per work.

## Phase 3 — Public beta

**Outcome:** Open the doors. Apply form goes live. Public follow/save flows work. Discovery feels like an editorial weekly publication.

- [ ] `/apply` form → admin queue with light scoring rubric.
- [ ] Follow + save flows + email digest of new featured works.
- [ ] Stripe Connect (Express) for creator payouts.
- [ ] Editorial home page redesign with weekly issue framing.
- [ ] Internationalization scaffolding (currency at minimum).
- [ ] Sitemap + structured data (`schema.org/CreativeWork`).
- [ ] Image pipeline via Cloudflare Images (smart cropping, AVIF).

## Phase 4 — Expo creator companion app

**Outcome:** A small native app that lets a working creator capture process video, jot a draft, and review notifications without a laptop.

- [ ] Expo Router shell becomes a real app with auth.
- [ ] Camera capture → uploads to Cloudflare Stream.
- [ ] Offline-first draft notes (synced via Supabase realtime later).
- [ ] Push notifications for admin actions and new sales.
- [ ] EAS Build pipeline + TestFlight + internal Android track.

## Future considerations (not committed)

- Algorithmic surfaces (only after real behavioral data).
- Marketplace-wide search (only when worth indexing).
- Physical fulfillment partner integration for prints/objects.
- Editorial guest curators / "issues" framing.
- Cohort-based creator residencies.
