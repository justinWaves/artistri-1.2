import Link from 'next/link';

import { BrandLogo } from '@/components/brand';
import { PublicFooter } from '@/components/public/public-footer';
import { isAccountType } from '@artistri/auth';
import type { AccountType } from '@artistri/product-types';

import { InviteIntake } from './invite-intake';
import { parseInviteSource, type InviteSource } from '@/lib/invite/schema';

export const metadata = {
  title: 'Join the early invite list — Artistrí',
  description:
    'Artistrí is opening in limited waves to artists, collectors, curators, and spaces shaping human-made culture.',
};

interface InvitePageProps {
  searchParams: Promise<{
    /** Canonical: `?role=collector|creator|curator|venue`. */
    role?: string | string[];
    /** Legacy alias for {@link role}; preserved for any QR/business
     * card stock already in the wild that used `?accountType=`. */
    accountType?: string | string[];
    /** Attribution channel: `?source=qr|business_card|event|…`. */
    source?: string | string[];
  }>;
}

/**
 * `/invite` — premium private-beta intake.
 *
 * # Page architecture
 *
 *   ┌───────────────────────────────────────────────────────────────┐
 *   │                                                  [SIGN IN]    │
 *   ├───────────────────────────────────────────────────────────────┤
 *   │                                                               │
 *   │       [animated Artistrí wordmark — hero]                     │
 *   │                                                               │
 *   │       PRIVATE BETA                                            │
 *   │       Join the early invite list.                             │
 *   │       Artistrí is opening in limited waves to …               │
 *   │                                                               │
 *   │       [ Premium intake form (client) ]                        │
 *   │                                                               │
 *   ├───────────────────────────────────────────────────────────────┤
 *   │  TERMS · PRIVACY · © · [☀ ⊙ ☾]                                 │
 *   └───────────────────────────────────────────────────────────────┘
 *
 * # Layout posture
 *
 * Single-column, centred, capped at ~36 rem so the form reads as
 * an exclusive intake — never edge-to-edge, never a SaaS modal.
 * Vertical centring uses `flex-1 + my-auto` so the form sits in
 * the visual middle of the available viewport space between
 * header and footer; on short laptop heights the form keeps its
 * top-aligned breathing room because `my-auto` collapses
 * gracefully when content fills the cell.
 *
 * # Background atmosphere
 *
 * No page-local background — the surface inherits the global
 * `body` solid + `body::before` fixed atmospheric gradient. Same
 * rule the `/signup` shell follows (page-level gradients stretch
 * on scroll and reveal seams, so the atmosphere lives on `body`
 * instead).
 *
 * # Theme toggle / system status / legal
 *
 * All live in `<PublicFooter>` so the header stays a single
 * sparse row (sign-in only). One toggle, one home.
 *
 * # Role preselect (URL → form)
 *
 *   /invite                   → no preselection; user chooses
 *   /invite?role=collector    → preselects `collector`
 *   /invite?accountType=venue → legacy alias for ?role=venue
 *   /invite?role=garbage      → falls back to no preselection
 *
 * The form's segmented selector remains user-changeable; the
 * query param only sets the initial choice. We intentionally
 * stopped defaulting to `creator` here so that the role cards
 * read as a deliberate choice on first contact for QR-code
 * arrivals that didn't carry a role.
 *
 * # Attribution (URL → DB)
 *
 *   /invite?source=qr               → persists `source = 'qr'`
 *   /invite?source=business_card    → business cards
 *   /invite?source=event            → conference / show flyers
 *   /invite?source=studio_visit     → in-person studio handoffs
 *   /invite?source=founder_outreach → direct outreach links
 *
 * Unknown values are silently dropped to `NULL` by `parseInviteSource`
 * — a malformed QR code must never block a real submission.
 */
export default async function InvitePage({ searchParams }: InvitePageProps) {
  const params = await searchParams;

  // `role` is the canonical param; `accountType` is the legacy
  // alias we still honour for in-the-wild QR codes / business
  // cards stamped before this refactor. The first valid match
  // wins; everything else falls through to "no preselection".
  const rawRole = pickFirst(params.role) ?? pickFirst(params.accountType);
  const defaultAccountType: AccountType | null = isAccountType(rawRole)
    ? rawRole
    : null;

  const defaultSource: InviteSource | null = parseInviteSource(
    pickFirst(params.source),
  );

  return (
    // ── Scroll architecture ──
    //
    // The wrapper is `fixed inset-0` so it pins to the visual
    // viewport on every device — body has nothing to rubber-band.
    //
    // The footer sits OUTSIDE the scrollable inner div, so it is
    // literally not in the scrollable area. The user can never
    // "scroll past the footer" because there is no DOM space
    // below it.
    //
    // Scroll lives on the inner `flex-1 overflow-y-auto` div.
    // `overscroll-contain` kills the rubber-band at that inner
    // div's scroll edges. Long content scrolls; short content
    // fits and sits centered via `my-auto` on `<main>`.
    <div data-atmosphere="auth" className="fixed inset-0 flex flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex min-h-full w-full max-w-[1240px] flex-col px-6 pt-5 sm:px-8 sm:pt-6 lg:px-12 lg:pt-7">

          {/*
            Header — the hero animated wordmark below is the brand
            asset on this surface. To avoid two competing wordmarks
            we render only the "Sign in →" utility link here.
            Mobile keeps the same single-element header for
            consistency with /signup.
          */}
          <header className="flex items-center justify-end">
            <Link
              href="/"
              className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:underline"
            >
              Sign in <span aria-hidden>→</span>
            </Link>
          </header>

          <main className="my-auto py-4 sm:py-12 lg:py-12">
            <div className="mx-auto w-full max-w-[44rem]">

              {/* Hero wordmark — animated gradient brand treatment.
                  The single brand mark on this page (the utility
                  header above carries no logo to keep the visual
                  hierarchy clean).

                  Mobile clamps a touch smaller so the first screen on
                  a phone leads with copy and form, not chrome.
                  Desktop still tops out near the headline cap-height
                  ratio. */}
              <div className="flex justify-center animate-reveal">
                <Link
                  href="/"
                  aria-label="Artistrí home"
                  className="inline-flex items-center rounded-sm transition-opacity duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {/*
                    `size="sm"` is intentional — its preset is just
                    `h-6` with NO responsive overrides, which lets the
                    clamp height in `className` cleanly win at every
                    breakpoint. Without this, the default `navbar` size
                    preset (`h-7 md:h-8`) would silently override the
                    clamp at md+ because tailwind-merge can't resolve a
                    base utility against a responsive one in the same
                    property group. The clamp here is the actual hero
                    size; `size="sm"` is a "nuke the preset" hint, not
                    a real visual size.
                  */}
                  <BrandLogo
                    variant="navbar"
                    tone="gradient"
                    size="sm"
                    className="h-[clamp(4.5rem,8vw,6.25rem)]"
                    alt=""
                  />
                </Link>
              </div>

              <div className="mt-3 text-center sm:mt-9 animate-reveal animate-reveal-delay-1">
                <p className="font-mono text-[0.6875rem] uppercase tracking-[0.22em] text-muted-foreground">
                  Private beta
                </p>
                <h1 className="product-title mt-1.5 text-balance text-[1.75rem] leading-[1.1] sm:mt-3 sm:text-[2.25rem] sm:leading-tight lg:text-[2.5rem]">
                  Join the early invite list.
                </h1>
                <p className="mx-auto mt-2 max-w-md text-pretty text-[0.9375rem] leading-snug text-foreground-soft sm:mt-3 sm:text-base sm:leading-relaxed">
                  Artistrí is opening in limited waves to artists, collectors,
                  curators, and spaces shaping human-made culture.
                </p>
              </div>

              <div className="mt-4 sm:mt-9 animate-reveal animate-reveal-delay-2">
                <InviteIntake
                  defaultAccountType={defaultAccountType}
                  source={defaultSource}
                />
              </div>

            </div>
          </main>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}

/**
 * Read the first scalar value out of a Next.js searchParam (which
 * may be `string | string[] | undefined`). Trims whitespace and
 * returns `null` when nothing usable is present.
 */
function pickFirst(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) {
    const first = value[0];
    return typeof first === 'string' && first.trim() ? first.trim() : null;
  }
  if (typeof value === 'string' && value.trim()) return value.trim();
  return null;
}
