# Artistrí — Account Types

> The four canonical account types and how they relate. Pair with
> `docs/PRODUCT_ARCHITECTURE.md` for the data model.

Artistrí has **four account types**. A single human (a single
`Profile`) may belong to **one or more** account types over time —
the model is many-to-many through `AccountMembership`. Do not
assume one human is forever one type.

A fifth surface — **Admin** — is *not* an account type. It is a
platform-level security role on `profiles.role`. See
[Admin (platform role)](#admin-platform-role) below for the
reconciliation between `AccountType`, `UserRole`, and the
routing-only `DashboardRole`.

| Type | Identity | Primary verb | Landing-page promise |
|---|---|---|---|
| Collector | Builds a personal cultural library | **Collect** | Collect original work. |
| Creator | Publishes work and Journeys | **Release** | Release your work. |
| Curator | Shapes taste, scenes, and discovery | **Curate** | Shape taste. |
| Venue | Hosts physical cultural experiences | **Host** | Host culture. |

The "landing-page promise" column is the one-line headline used on
the root gateway pathway cards. Keep landing copy consistent with
this column whenever it is updated.

> **Route canon (post-M4.5).** The authenticated workspace is the
> `/app/*` tree behind `AppShell` — `/app/discover` (the Channel),
> `/app/collection`, `/app/profile`, etc. The pre-M4.5 routes
> (`/discover`, `/library`, `/creator`, `/curator`, `/venue`,
> `/work/...`) are either public marketing/profile pages or
> superseded placeholders; see [`ROADMAP.md`](./ROADMAP.md)
> Milestone 5 for the shipped-vs-pending surface list. Public
> read-only pages live at `/creators/[slug]`,
> `/works/[creator]/[work]`, and `/collections/[slug]`. The
> "Primary product surfaces" lists below reflect this canon.

---

## Collector

### Purpose

The Collector is the default account type. Every authenticated
human starts as a Collector. They build a personal cultural library
across mediums (music, visual art, film, books, dinners, editions,
event memories).

### Permissions direction

Read-mostly. Can save / collect / support / download. Cannot
publish work, host events, or feature others' work in a public
sense. Can build private (or eventually shared) collections.

### Primary product surfaces

- `/app/discover` — the Channel (editorial discovery surface)
- `/app/channel/[workSlug]` — full-screen Work Viewer (Journey strip, snippet player, Save / Collect / Not-interested)
- `/app/collection` — personal cultural library; `/app/collection/saved` for the saved shelf
- `/app/wallet` — credits wallet (scaffold)
- `/app/profile` — collector profile (display name, avatar, public collections if opted in)
- `/app/settings` — profile + library privacy, appearance
- Public read-only: `/works/[creator]/[work]`, `/collections/[slug]`

### MVP responsibilities

- Save works to library
- Create collections within the library
- Support creators via credits (lightweight)
- Download purchased editions
- Manage profile and library privacy

### Future responsibilities

- Public collections (shareable)
- Library annotations (private)
- Cross-collector recommendations (opt-in)
- Library export / archival
- Library-to-real-world (print library map, listening session
  scheduling, etc.)

---

## Creator

### Purpose

The Creator publishes work, ships Journeys, and operates a
verified cultural identity on the platform. Creator accounts are
**curated** (lightweight review) to protect signal — but not
gatekept.

### Permissions direction

Read + publish (own work). Can publish Works, Releases, Journeys,
Editions, and Collections of own work. Can manage own profile and
respond to credits / orders.

### Primary product surfaces

- `/app/create-work` — publish a Work (`CreateWorkForm`)
- `/app/work/[workSlug]` — manage an owned Work
- `/creators/[slug]` — public creator profile (read-only)
- Pending (Milestone 5/6): Journey editor, release planning, creator analytics — see [`ROADMAP.md`](./ROADMAP.md)
- Creators are also Collectors, so the full `/app/*` collector surface applies to them too

### MVP responsibilities

- Apply for a creator account (`/apply`)
- Publish Works with title / medium / description / cover media
- Publish Journeys with multi-block narrative
- Schedule and ship Releases
- Manage Editions (paid / free / limited)
- Receive credits and orders

### Future responsibilities

- Multi-medium creators (music + visual + book) under one identity
- Collaborator credits (multiple Creators on one Work)
- Drafts / unlisted releases
- Creator analytics (deliberately minimal — no vanity metrics)
- Direct messages from collectors (opt-in)

---

## Curator

### Purpose

The Curator shapes taste, context, scenes, and discovery for
work made by others. Curators are the human signal layer that
prevents the platform from collapsing into recommendation
algorithms — they are why something feels worth paying attention
to in the first place.

Curators are **not creators**. Creators release original work;
Curators shape the cultural context around it.

### Who counts as a Curator

The Curator account type is intentionally broad and includes any
human or organization whose practice is *creating cultural
context, scenes, and discovery pathways*:

- DJs and selectors
- Magazines, zines, and editorial publications
- Playlist curators (across mediums, not just music)
- Critics, essayists, and cultural writers
- Galleries and gallerists
- Scene builders, collectives, and communities
- Tastemakers and culture-led individuals
- Labels (where the labelhood is curation, not original release)
- Festival programmers and cultural directors

If the practice is "release my own work," that is a Creator. If
the practice is "shape what gets seen, in what context, with what
story," that is a Curator. Many humans hold both — that's
explicitly supported via `AccountMembership`.

### Permissions direction

Read + curate. Can build public Collections of others' work, write
contextual notes / introductions / essays on those Collections,
publish themed scenes and lineups, and (with explicit consent from
creators) feature works on the Discover surface.

### Primary product surfaces

- `/app/create-set` — build a curated set (`CreateSetForm`)
- `/app/sets` — manage published sets
- `/app/discover` — the Channel; curator attribution on featured surfaces (future)
- Pending (Milestone 5): public curator profile, collection notes, curator credit on the Channel — see [`ROADMAP.md`](./ROADMAP.md)

### MVP responsibilities

- Apply for a curator account (`/apply/curator`)
- Build public Collections of others' Works
- Write Collection notes (Journey-style narrative on a collection)
- Publish themed scenes / lineups / playlists / mixtapes that
  reference Works from multiple Creators

### Future responsibilities

- Editorial guest features on Discover
- Curator residencies (time-bound takeovers of a Discover region)
- Cross-collaboration with Creators (e.g. release-week features)
- Curator-to-Venue partnerships (shaping physical events)
- Long-form cultural essays anchored to Collections

---

## Venue

### Purpose

The Venue hosts the offline counterpart of the platform: rooms
with taste — performance spaces, restaurants, galleries,
listening rooms — that curate experiences, lineups, dinners,
drops, and scenes.

### Permissions direction

Read + publish (own events). Can publish VenueEvents, list
performing Creators, manage RSVPs / tickets (eventually), and
share editorial context for the venue identity itself.

### Primary product surfaces

- `/app/events` — venue event management
- `/app/programming` — lineup / programming surface
- Pending (Milestone 5): public venue profile, events CRUD, lineup management, ticket scaffolding — see [`ROADMAP.md`](./ROADMAP.md)
- `/app/discover` — venue events surface alongside creator releases (future)

### MVP responsibilities

- Apply for a venue account (`/apply/venue`)
- Publish basic venue identity (location, type, voice)
- Publish VenueEvents (date, lineup, description, capacity)

### Future responsibilities

- Ticketing / RSVP (Stripe-backed)
- Venue-curated lineups (Curator-style featuring within events)
- Venue-Creator partnerships (residencies, exclusives)
- Venue libraries (collector-style shelves of past events)
- Venue ↔ Creator direct messaging

---

## Cross-type rules

### Many-to-many

A `Profile` may have memberships in multiple `Account`s of
different types. Example: an electronic musician (Creator) who
also runs a listening room (Venue) and curates a yearly mixtape
series (Curator). The model handles this via
`AccountMembership` join table.

### Switching context

The product needs a clear "you are operating as ___" mental model.
The header / app shell should always show which account context the
user is currently acting in (Personal / Studio / Venue / Press),
with a switcher when the Profile has multiple memberships.

### Default starting state

Every new user is a Collector. Creator / Curator / Venue
memberships are added via application flows. Today every public
account path is an **early-access intake** — the canonical
`<ComingSoonGateway>` shell ships role-specific copy and funnels
into a single shared form at `/invite`.

| Account type | Public path(s) | Intake destination |
|---|---|---|
| Collector | `/collector`, `/signup/collector` | `/invite?accountType=collector` |
| Creator | `/apply/creator`, `/apply` (legacy redirect) | `/invite?accountType=creator` |
| Curator | `/apply/curator`, `/curator` | `/invite?accountType=curator` |
| Venue | `/apply/venue`, `/venue` | `/invite?accountType=venue` |

Both URL pairs per type render the same coming-soon page so old
inbound links keep working. The `/curator` and `/venue` URLs were
previously `requireDashboardRole` placeholder dashboards; they are
public coming-soon pages until the real workspaces ship. When
those workspaces land, restore the dashboard guard inside a fresh
component before adding any private data read.

### Early-access intake (`/invite`)

The single source of truth for incoming leads. All four
coming-soon paths funnel here with `?accountType=` preselected.
Submissions land in `public.early_invite_requests` (migration
`0004_early_invite_requests.sql`) and are managed from the
`/admin/invite-list` admin surface.

Schema highlights:

- **Dedup key**: unique index on `email_normalized` (server
  computes it from the user-supplied email field). Repeat
  submissions UPDATE the existing row's identity / consent /
  source columns; admin lifecycle markers
  (`reviewed_at` / `invited_at` / `archived_at` /
  `converted_at`) are preserved.
- **RLS posture**: enabled, with no public policy. Inserts go
  through the `submitInviteRequest` server action (service-role).
  Admins read/write via the
  `early_invite_requests_admin_all` policy.
- **Conversion attribution**: `converted_profile_id` +
  `converted_at` are set by the future signup converter. Leads
  are never deleted.

Form fields: `name` (req), `email` (req), `phone` (opt),
`account_type` (req, segmented), `consent_contact` (req),
`consent_sms` (opt). Honeypot field `company` blocks bots; if
filled, the action returns the success state silently.

### Visibility rules

- Collector library is **private by default**
- Creator profiles are **public by default**
- Curator profiles are **public by default**
- Venue profiles are **public by default**
- A user's collector activity is **never** disclosed from a
  creator/curator/venue profile (separate identity surfaces)

---

## Permissions matrix (planning summary)

|  | Collector | Creator | Curator | Venue |
|---|---|---|---|---|
| Save work to library | ✅ | ✅ | ✅ | ✅ |
| Publish own work | — | ✅ | — | — |
| Publish Journeys on own work | — | ✅ | — | — |
| Build public Collections of others' work | — | — | ✅ | — |
| Publish events | — | — | — | ✅ |
| Receive credits | — | ✅ | future | future |
| Manage Editions | — | ✅ | — | — |
| Featured on Discover | — | by curator | by editorial | by curator |
| Direct messages from public | — | opt-in | opt-in | opt-in |

---

## Implementation phasing

| Phase | Account work |
|---|---|
| Milestone 4 | `Profile`, `Account`, `AccountMembership` core tables. Default Collector created on auth signup. Admin sign-in works end-to-end. |
| Milestone 5 | Creator portal (existing), Curator portal (new), Venue portal (existing). Application flows. |
| Milestone 6 | Library + Journey primitives. |
| Milestone 7 | Commerce / credits / downloads. |

See `docs/ROADMAP.md`.

---

## Admin (platform role)

Artistrí's internal team operates as **Admins**. Admin is *not*
an `AccountType` — it is a security elevation on
`profiles.role` (the `user_role` Postgres enum). Treating it as
an account would muddy the workspace model: admins do not
"collect" or "release"; they curate, approve, and moderate
across every workspace at once.

### How the three role-like concepts reconcile

| Concept | Lives in | Values | Authority |
|---|---|---|---|
| `AccountType` | `@artistri/product-types` | `collector \| creator \| curator \| venue` | The product workspace model. Maps 1:1 to the future `accounts.account_type` enum. |
| `UserRole` | `@artistri/schemas` | `user \| creator \| admin \| super_admin` | The DB-side security role on `profiles.role` today. |
| `DashboardRole` | `@artistri/auth/dashboard` | `collector \| creator \| curator \| venue \| admin` | A routing-only projection: "which dashboard surface is this?" Used by the route guards. |

`DashboardRole = AccountType | 'admin'`. The admin entry is what
lets the shared dashboard chrome render an admin surface
(Overview / Accounts / Works / Curation / Settings) using the
same primitives as the four workspace types.

### Pre-Milestone-4 mapping

Until `accounts` + `account_memberships` lands, dashboard role
is computed from `profiles.role` alone:

```
admin / super_admin (UserRole)  → 'admin'
creator             (UserRole)  → 'creator'
user                (UserRole)  → null  (no workspace yet)
```

Post-M4, `account_memberships` becomes the source of truth for
the four workspace lanes; `profiles.role = admin` continues to
elevate to `'admin'` regardless of any workspace memberships.

### Admin sign-in

Admins have a dedicated back-of-house entry at **`/admin/sign-in`**
(lives in the sibling `(admin-auth)` route group so the page is
public). The form posts to the same `signInWithPassword` server
action used by the consumer gateway, so the role-aware redirect
logic in `resolvePostSignInRedirect()` continues to route
`admin` / `super_admin` users to `/admin` after sign-in.

The middleware enforces the entry split:

  - Unauth `/admin` / `/admin/*` traffic → `/admin/sign-in?redirect=<path>`
  - Unauth workspace traffic (`/creator`, `/collector`, etc.) → `/?redirect=<path>`

`(admin)/layout.tsx` re-checks the role server-side via
`canAccessAdmin(role)` and Postgres RLS is the final source of
truth.

Below the admin form: a "Not an admin? Work with us." link to
`/careers` so accidental visitors have a graceful exit toward the
public hiring surface.

### Provisioning admins

Admins are seeded with `pnpm seed:admins`, which reads
`scripts/admins.json` (gitignored) and creates auth users +
promotes their `profiles.role` to `'admin'` via the service-role
client. See `scripts/admins.example.json` for the schema and
`scripts/seed-admins.ts` for the implementation.

**Credentials hygiene — non-negotiable.**

1. **Unique strong passwords per admin.** Generate with
   `openssl rand -base64 24` (or a password manager). NEVER
   reuse a value across admins. NEVER use a memorable shared
   value like `admin123`. The seed script rejects placeholder
   strings and anything shorter than 12 characters.
2. **`scripts/admins.json` is gitignored — keep it that way.**
   Treat it as a secret artifact: store the canonical copy in
   1Password (or your equivalent vault) and remove the local
   file when you are not actively running the script. Do not
   share it over Slack / email / any channel that retains
   plaintext.
3. **Dry-run first.** Always run `pnpm seed:admins --dry-run`
   before a write, and read the output. The dry run never
   contacts auth-write endpoints.
4. **Rotate immediately after seed.** Two paths:
   - **Self-service** — each admin signs in once and changes
     their password via the dashboard. Preferred.
   - **Operator** — re-run `pnpm seed:admins --rotate-passwords`
     with fresh per-admin values in `scripts/admins.json`. Only
     do this if you cannot rely on self-service.
5. **No shared "temporary password" anywhere — ever.** Not in
   code, comments, docs, example files, ticket descriptions, or
   chat history. If a temp password is ever shared, rotate it
   the moment seeding completes and treat the original as
   compromised.

The seed script enforces (1) by validating every record on
load. The repo enforces (2) via `.gitignore`. (3)–(5) are
operator discipline.

### Routing — `DashboardRole` mapping

Pre-M4.2 (current), the dashboard guards in
`apps/web/lib/auth/dashboard.ts` enforce:

| Target route   | Access rule                                                                  |
| -------------- | ---------------------------------------------------------------------------- |
| `/admin`       | `profiles.role` ∈ `{admin, super_admin}` (else `/unauthorized`).             |
| `/creator`     | `profiles.role = 'creator'` OR admin (else `/unauthorized`).                 |
| `/collector`   | **Public** — coming-soon page, no auth required. (See note below.)           |
| `/curator`     | **Public** — coming-soon page, no auth required.                             |
| `/venue`       | **Public** — coming-soon page, no auth required.                             |

> **Coming-soon posture.** `/collector`, `/curator`, and `/venue`
> were previously authenticated `requireDashboardRole` placeholder
> dashboards. They are now public pages that render
> `<ComingSoonGateway>` and funnel into `/invite`. When the real
> workspaces ship in Milestone 4.2, restore the
> `requireDashboardRole(...)` guard inside a fresh dashboard
> component before adding any private data read.

### Admin permissions direction

Read + write across every workspace. Admins approve creator
applications, review submitted Works, build editorial Collections
on Discover, and moderate. Future: per-admin scopes (e.g.
"curation desk only" vs "full platform").

### Admin product surfaces

- `/admin` — overview / curation desk
- `/admin/invite-list` — early-access invite triage (search,
  filter, mark reviewed / invited / archived)
- `/admin/users` — active user roster (placeholder — opens with
  M4.2 once `account_memberships` lands)
- `/admin/creators` — creator approval queue (existing)
- `/admin/works` — submitted Works (existing)
- `/admin/collections` — editorial Collections (existing)
- `/admin/uploads` — upload moderation (placeholder)
- `/admin/analytics` — operational analytics (placeholder)
- `/admin/staff` — back-of-house roster (existing)

The placeholder surfaces render the shared
`<AdminPlaceholder>` component
(`apps/web/components/admin/admin-placeholder.tsx`) — a calm
future-facing pattern that lists planned capabilities. Wire a
real surface inside the existing `(admin)/admin/...` route when
the data layer is ready; the sidebar entry already exists.

