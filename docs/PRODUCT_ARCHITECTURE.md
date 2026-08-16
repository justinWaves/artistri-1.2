# Artistrí — Product Architecture

> The future-safe architecture of core product objects. **This doc
> is forward-looking.** Some objects exist in the live schema today;
> some don't yet. The doc establishes the canonical shape so future
> migrations can converge on it.
>
> When this doc and the live Supabase schema disagree, the doc
> describes the *forward target* — the schema is converging on it
> incrementally rather than in one cutover.
>
> **Update (2026-06):** the original `0002_account_model_proposal`
> draft was retired in the M4.5 sprint; the live schema is now
> evolving toward this shape via the regular numbered migrations
> (`0008`–`0014` and beyond). See [`docs/DATA_MODEL.md`](./DATA_MODEL.md)
> and [`docs/ROADMAP.md`](./ROADMAP.md) Milestone 4.

## Top-level taxonomy

```
Profile  ──────────────────────────────────────────────┐
   │                                                   │
   ├─ AccountMembership ─→ Account                     │
   │                          │                        │
   │                          ├─ CreatorProfile        │
   │                          ├─ CollectorProfile      │
   │                          ├─ CuratorProfile        │
   │                          └─ VenueProfile          │
   │                                                   │
   └─ Library (one per Profile, default Collector)     │
        │                                              │
        └─ Collection ──┐                              │
                        │                              │
Work ←──── Release ←────┴── (referenced by collections)│
   │                                                   │
   └─ Journey ─→ JourneyBlock[]                        │
                                                       │
Edition ─────────── (a purchasable version of a Work)  │
   │                                                   │
   └─ DownloadEntitlement (per Profile)                │
                                                       │
Credit (Profile → Creator, monetary support)           │
                                                       │
VenueEvent (owned by Account where type=venue) ────────┘
```

---

## Core objects

### Profile

A single human, regardless of what account roles they hold.

```ts
interface Profile {
  id: string;                  // uuid
  email: string;
  display_name: string | null;
  avatar_media_id: string | null;
  default_account_id: string | null;
  created_at: string;
  updated_at: string;
}
```

A Profile is created automatically on Supabase auth signup. The
default `Account` (a Collector account) is created in the same
transaction.

### Account

The workspace identity a Profile operates under. One Profile may
belong to many Accounts via `AccountMembership`.

```ts
type AccountType =
  | "collector"
  | "creator"
  | "curator"
  | "venue";

type AccountStatus =
  | "draft"
  | "invited"
  | "applied"
  | "approved"
  | "active"
  | "suspended";

interface Account {
  id: string;
  type: AccountType;
  status: AccountStatus;
  slug: string | null;          // public URL slug for non-collector types
  display_name: string;
  about: string | null;
  cover_media_id: string | null;
  created_at: string;
  updated_at: string;
}
```

### AccountMembership

The many-to-many join between Profile and Account, with a per-
membership role.

```ts
type AccountRole =
  | "owner"
  | "admin"
  | "editor"
  | "viewer";

interface AccountMembership {
  id: string;
  profile_id: string;
  account_id: string;
  role: AccountRole;
  created_at: string;
  invited_by_profile_id: string | null;
}
```

Most accounts have exactly one `owner` profile (the human who
created or applied for them). Future: agencies / management
companies / multi-person creator collectives may invite additional
admins / editors.

### CreatorProfile / CollectorProfile / CuratorProfile / VenueProfile

Type-specific profile metadata, joined 1:1 to `Account` by
`account_id`. Implementation tip: use one table per profile type
rather than a polymorphic JSON blob — the visual differences
across types are large enough that constraints, indexes, and
application code benefit from explicit columns.

```ts
interface CreatorProfile {
  account_id: string;          // FK to Account where type='creator'
  artist_name: string;
  bio: string | null;
  primary_medium: WorkMedium | null;
  links: Array<{ label: string; href: string }> | null;
  verification_status: "unverified" | "pending" | "verified";
  open_to_collab: boolean;
}

interface CollectorProfile {
  account_id: string;
  pronouns: string | null;
  library_visibility: "private" | "shared" | "public";
}

interface CuratorProfile {
  account_id: string;
  curatorial_voice: string | null;   // short bio of taste / focus
  notable_collections_count: number; // denormalized
}

interface VenueProfile {
  account_id: string;
  city: string;
  region: string | null;
  country: string;
  venue_type: VenueType;
  capacity: number | null;
  about_room: string | null;
}
```

---

## Content verticals

The **brand-level taxonomy** Artistrí ships with at launch. This
sits one level above `WorkMedium` (which is a low-level format
hint like `music_track` or `print`) and gives the product a
small, deliberate set of *cultural surfaces* it commits to.

Source of truth lives in
`packages/product-types/src/content-verticals.ts`. UI surfaces
that need to render a vertical pull from `CONTENT_VERTICALS`;
they never hand-roll labels or colors.

```ts
type ContentVertical =
  | 'music'
  | 'visual_art'
  | 'physical_art'
  | 'food'
  | 'events';

type FutureContentVertical =
  | 'film'
  | 'writing'
  | 'design'
  | 'fashion'
  | 'architecture';

interface ContentVerticalMeta {
  id: ContentVertical;
  label: string;                                 // "Music"
  colorToken: 'ember' | 'violet' | 'ink' | 'mint' | 'emberSoft';
  description: string;                           // one-line placard
}
```

### Launch verticals (5)

| `id`            | Label         | `colorToken` | Notes                                            |
| --------------- | ------------- | ------------ | ------------------------------------------------ |
| `music`         | Music         | `ember`      | Songs, records, mixes, scores, sound-led work    |
| `visual_art`    | Visual Art    | `violet`     | Painting, photo, digital, illustration           |
| `physical_art`  | Physical Art  | `ink`        | Objects, sculpture, apparel, books, crafted      |
| `food`          | Food          | `mint`       | Culinary, dinners, menus, tastings, food culture |
| `events`        | Events        | `emberSoft`  | Performances, residencies, drops, salons         |

### Future verticals

`FutureContentVertical` reserves stable ids for verticals we have
considered and **deferred past launch**: Film, Writing, Design,
Fashion, Architecture. Each has a documented `reason` in
`FUTURE_CONTENT_VERTICALS`. They do not appear in product UI yet.

### Decision: Literature / Writing is not a launch vertical

Substack and the broader newsletter ecosystem already serve
writing channels well. Adding Literature would also widen launch
scope at a moment when Artistrí is trying to become legible for
visual, sonic, physical, culinary, and event-based work first.
Writing remains a `FutureContentVertical` and is added when an
editorial Journey surface for prose is properly designed.

### Database compatibility

The live `WorkMedium` enum on `Work` (below) still includes
`book` and other format hints that span verticals; we **do not
remove** DB enum values. `ContentVertical` is the brand-level
taxonomy that classifies a Work regardless of its low-level
medium, and `WorkMedium` is the engineering hint about how to
play / render it. The two coexist.

### UI primitive

Tags render via `<ContentVerticalTag vertical="music" />` from
`@artistri/ui`. The convenience `<ContentVerticalTagRow />`
renders the canonical launch row. See the component's own doc
comment (`packages/ui/src/content-vertical-tag/`) for the visual
rules and the Sonic Violet exception.

---

## Work, Release, Journey

### Work

The canonical creative artifact. A song, an album, a print, a
short film, a book, a culinary experience.

```ts
type WorkMedium =
  | "music_track"
  | "music_album"
  | "video"
  | "film"
  | "image"
  | "print"
  | "book"
  | "culinary"
  | "object"
  | "other";

type WorkStatus =
  | "draft"
  | "scheduled"
  | "published"
  | "archived";

interface Work {
  id: string;
  creator_account_id: string;        // FK to Account (type=creator)
  slug: string;
  title: string;
  subtitle: string | null;
  medium: WorkMedium;
  status: WorkStatus;
  description: string | null;
  cover_media_id: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}
```

### Release

A publishing event for a Work — the moment it ships, with optional
pre-release windows, exclusivity, and edition definitions.

```ts
type ReleaseStatus =
  | "draft"
  | "scheduled"
  | "live"
  | "completed"
  | "cancelled";

interface Release {
  id: string;
  work_id: string;
  status: ReleaseStatus;
  release_at: string;                 // intended publish time
  is_exclusive: boolean;
  notes: string | null;
  created_at: string;
}
```

### Journey

A swipeable narrative container for a Work — 9:16 video, photos,
text entries, release notes, drafts, artifacts, meaning.

```ts
type JourneyBlockType =
  | "video"
  | "image"
  | "text"
  | "audio"
  | "quote"
  | "artifact"
  | "release_note";

interface Journey {
  id: string;
  work_id: string;
  title: string | null;               // optional Journey title
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

interface JourneyBlock {
  id: string;
  journey_id: string;
  type: JourneyBlockType;
  position: number;                   // order within Journey
  payload: JourneyBlockPayload;       // discriminated by `type`
  created_at: string;
}

type JourneyBlockPayload =
  | { type: "video"; media_id: string; caption?: string }
  | { type: "image"; media_id: string; caption?: string }
  | { type: "text"; text: string }
  | { type: "audio"; media_id: string; caption?: string }
  | { type: "quote"; text: string; attribution?: string }
  | { type: "artifact"; media_id: string; description?: string }
  | { type: "release_note"; release_id: string; note: string };
```

---

## Library and Collection

### Library

A Profile's personal cultural library. One per Profile (created
with the default Collector account at signup). Holds Works (via
saves) and is the home for the Profile's Collections.

```ts
interface Library {
  id: string;
  profile_id: string;
  visibility: "private" | "shared" | "public";
  created_at: string;
}

interface LibraryItem {
  id: string;
  library_id: string;
  work_id: string;
  saved_at: string;
  note: string | null;
}
```

### Collection

A curated grouping of Works. Owned by an Account (so a Curator can
publish a collection, and a Collector can build a library
sub-shelf).

```ts
type CollectionVisibility = "private" | "unlisted" | "public";

interface Collection {
  id: string;
  owner_account_id: string;
  title: string;
  slug: string;
  description: string | null;
  visibility: CollectionVisibility;
  cover_media_id: string | null;
  created_at: string;
  updated_at: string;
}

interface CollectionWork {
  id: string;
  collection_id: string;
  work_id: string;
  position: number;
  curator_note: string | null;        // per-work note (Curator use)
}
```

---

## Commerce primitives

### Credit

A monetary support payment from a Profile to a Creator (no
delivered artifact, just direct support). Brands as "credits" in
copy — friendly + serious.

```ts
type CreditStatus =
  | "pending"
  | "succeeded"
  | "refunded"
  | "failed";

interface Credit {
  id: string;
  from_profile_id: string;
  to_account_id: string;              // creator account
  amount_cents: number;
  currency: string;                   // ISO 4217
  status: CreditStatus;
  message: string | null;             // optional public note
  stripe_payment_intent_id: string | null;
  created_at: string;
}
```

### Edition

A purchasable version of a Work — vinyl record, signed print,
download bundle, ticketed listening session.

```ts
type EditionFormat =
  | "download"
  | "physical"
  | "experience"
  | "stream_unlock";

interface Edition {
  id: string;
  work_id: string;
  format: EditionFormat;
  title: string;                      // "Limited 12-inch", "Signed Print"
  description: string | null;
  price_cents: number;
  currency: string;
  inventory: number | null;           // null = unlimited
  is_active: boolean;
  created_at: string;
}
```

### DownloadEntitlement

A Profile's right to download files from an Edition (after
purchase).

```ts
interface DownloadEntitlement {
  id: string;
  profile_id: string;
  edition_id: string;
  granted_at: string;
  expires_at: string | null;          // null = permanent
  download_count: number;             // for soft caps / observability
}
```

---

## Venue primitives

### VenueType

```ts
type VenueType =
  | "performance_room"
  | "restaurant"
  | "gallery"
  | "listening_room"
  | "studio"
  | "outdoor"
  | "other";
```

### VenueEvent

```ts
type EventStatus = "draft" | "scheduled" | "live" | "completed" | "cancelled";

interface VenueEvent {
  id: string;
  venue_account_id: string;           // FK to Account (type=venue)
  title: string;
  slug: string;
  starts_at: string;
  ends_at: string;
  capacity: number | null;
  description: string | null;
  cover_media_id: string | null;
  performing_creator_account_ids: string[];   // FK array
  status: EventStatus;
  is_ticketed: boolean;
  ticket_price_cents: number | null;
  created_at: string;
  updated_at: string;
}
```

---

## Type definitions in code

The TypeScript shapes for everything above live in
`packages/product-types/`:

| File | Exports |
|---|---|
| `accounts.ts` | `Profile`, `Account`, `AccountMembership`, `*Profile`, related enums |
| `works.ts` | `Work`, `Release`, `Collection`, related enums |
| `journeys.ts` | `Journey`, `JourneyBlock`, `JourneyBlockPayload`, related enums |
| `commerce.ts` | `Credit`, `Edition`, `DownloadEntitlement`, related enums |
| `venues.ts` | `VenueType`, `VenueEvent`, related enums |

These types are deliberately **decoupled from the live database
schema** during this milestone. They describe the future-safe
shape. The mapping from the existing tables (in `@artistri/db`,
`@artistri/schemas`) to these types is done in adapter layers as
each surface migrates.

---

## What lives where

| Concern | Package |
|---|---|
| Brand foundation values | `packages/design-tokens` |
| UI primitives | `packages/ui` |
| Forward-looking product types | `packages/product-types` |
| Validated schemas (current DB shapes) | `packages/schemas` |
| Domain types from current schemas | `packages/types` |
| Database queries | `packages/db` |
| Auth helpers | `packages/auth` |
| Media (Cloudflare R2 + Stream) | `packages/media` |

---

## Migration path

The original strategy was a single cutover via the
`0002_account_model_proposal` draft. That draft was **retired in
M4.5** in favor of incremental migrations that bring the live
schema toward the canonical `accounts` / `account_memberships`
shape one slice at a time. The post-M4.5 migrations (`0008`
onward — see [`docs/DATA_MODEL.md`](./DATA_MODEL.md)) are the
real-world path, and the type definitions in
`packages/product-types/` remain the forward target this document
describes.

For the milestone-level plan and what's shipped vs. pending, see
[`docs/ROADMAP.md`](./ROADMAP.md).

---

## Dashboard role model (Milestone 4)

Three different "role-like" concepts coexist, on purpose:

| Concept | Where | Values | Purpose |
|---|---|---|---|
| `AccountType` | `@artistri/product-types` | `collector \| creator \| curator \| venue` | The kind of **workspace** a Profile operates under. Maps 1:1 to the future `accounts.account_type` enum. |
| `UserRole` | `@artistri/schemas` | `user \| creator \| admin \| super_admin` | The **security role** that sits on `profiles.role` today. Admin/super_admin are platform elevations, not workspaces. |
| `DashboardRole` | `@artistri/auth` | `collector \| creator \| curator \| venue \| admin` | The **routing + protection** projection. Used by the route guards in `apps/web/lib/auth/dashboard.ts`. |

`DashboardRole = AccountType | 'admin'`. It exists because the
dashboard UI needs to switch between five surfaces, but the
underlying database model only has four workspace types — admin
is a `UserRole` elevation, not an `Account`.

### Helpers (`@artistri/auth/dashboard`)

```ts
type DashboardRole = AccountType | 'admin';

function isAccountType(value): value is AccountType;
function isDashboardRole(value): value is DashboardRole;
function getDefaultDashboardPath(role: DashboardRole): string;
function normalizeRole(input: unknown): DashboardRole | null;
function canAccessDashboard(actor, target: DashboardRole): boolean;
function canAccessAdminDashboard(actor): boolean;
```

`normalizeRole` projects from `UserRole` to `DashboardRole`:

```
admin / super_admin (UserRole)  → 'admin'
creator             (UserRole)  → 'creator'
user                (UserRole)  → null  (no workspace yet)
any AccountType                  → that AccountType
```

The `user → null` case is intentional. Pre-M4 we do **not**
auto-bind every authenticated profile to a Collector workspace —
that binding lands with the `accounts` + `account_memberships`
migration.

### Server-side route guards (`apps/web/lib/auth/dashboard.ts`)

| Helper | Behavior |
|---|---|
| `getDashboardActor()` | Resolves `{ authenticated, userRole, workspaceTypes, defaultRole }` from `getAuthContext()`. |
| `getCurrentDashboardRole()` | Just the `DashboardRole \| null` projection. |
| `requireAuthenticated(path)` | Redirects unauthenticated users to `/?redirect=<path>`. |
| `requireAdmin(path)` | `requireAuthenticated` + `canAccessAdminDashboard`; non-admins go to `/unauthorized`. |
| `requireDashboardRole(target, path)` | Generic guard for any workspace dashboard. Pre-M4 it permits any signed-in profile to view the collector / curator / venue placeholder shells (the shells themselves carry "workspace scaffold" copy so the behavior is honest). |
| `resolvePostSignInRedirect(actor, safeRedirect)` | Where to send a freshly-authenticated profile: same-origin `?redirect=` if any, else admin → `/admin`, creator → `/creator`, else `/discover`. |

### Middleware

`apps/web/middleware.ts` gates the protected route trees so
anonymous traffic never renders a workspace shell uselessly.
Currently protected: `/creator`, `/admin`, `/collector`,
`/curator`, `/venue`, `/api/media`. Anonymous hits redirect to
`/?redirect=<path>`. Role enforcement still happens inside each
layout via the helpers above + Postgres RLS.

