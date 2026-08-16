import Link from 'next/link';

import { BrandLogo } from '@/components/brand';
import { GatewayCtaCard } from '@/components/landing/gateway-cta-card';
import { PublicFooter } from '@/components/public/public-footer';
import type { AccountType } from '@artistri/product-types';

interface ComingSoonGatewayProps {
  /**
   * Account type this surface represents. Drives the eyebrow,
   * the invite CTA's `?accountType=` param, and the headline copy.
   */
  accountType: AccountType;
  /** Mono uppercase label above the headline (e.g. "FOR CREATORS"). */
  eyebrow: string;
  /** Big editorial headline — short, sentence-case, ends with a period. */
  title: string;
  /**
   * One-paragraph clarifier under the title. Keep it tight — this
   * page exists to set expectations, not to sell.
   */
  body: string;
}

/**
 * Premium "coming soon" gateway for unfinished public account paths.
 *
 * # Page shape
 *
 *   ┌──────────────────────────────────────────────────────────────┐
 *   │  [LOGO]                                                      │
 *   │                                                              │
 *   │       FOR CREATORS                                           │
 *   │       Creator applications                                   │
 *   │       are opening soon.                                      │
 *   │                                                              │
 *   │       Subhead paragraph — one short, calm sentence.          │
 *   │                                                              │
 *   │       ┌──────────────────────────────────────────┐           │
 *   │       │  EARLY ACCESS                            │           │
 *   │       │  Join the early invite list.    [  ↗  ] │           │
 *   │       └──────────────────────────────────────────┘           │
 *   │                                                              │
 *   │       ← Back to Artistrí                                     │
 *   ├──────────────────────────────────────────────────────────────┤
 *   │  TERMS · PRIVACY · © · [☀ ⊙ ☾]                                │
 *   └──────────────────────────────────────────────────────────────┘
 *
 * # Design intent
 *
 * Each unfinished public account path (creator/curator/venue/
 * collector) currently dead-ends in a static "we'll let you know"
 * page. This component replaces that pattern with a single,
 * canonical surface that:
 *
 *   - Re-uses the canonical Artistrí gradient wordmark (the same
 *     animated brand asset you see on `/` and `/signup`) — the
 *     coming-soon page should feel premium, not like a 404.
 *   - Funnels every account path into the **same** invite intake
 *     at `/invite`, with `?accountType=` preselected so the form
 *     remembers what the visitor was trying to apply for.
 *   - Inherits the global `body` + `body::before` atmospheric
 *     gradient (no page-local background) so the surface visually
 *     belongs to the same world as the gateway.
 *   - Hosts the canonical `PublicFooter` so theme/system status
 *     are always reachable, mobile and desktop alike.
 *
 * # Layout
 *
 * Single centered editorial column (`container-reading`), generous
 * vertical breathing room, vertically centered between header and
 * footer via `flex-1 + my-auto`. Mobile compresses gracefully via
 * `clamp()`-style spacing without ever needing scroll on standard
 * iPhone viewports.
 *
 * # Why a shared component
 *
 * Without this, four near-identical pages would drift in copy
 * scale, CTA wiring, and footer treatment. Centralising the
 * shell keeps the design-system promise: one premium coming-soon
 * surface, four sets of role-specific copy.
 */
export function ComingSoonGateway({
  accountType,
  eyebrow,
  title,
  body,
}: ComingSoonGatewayProps) {
  return (
    // ── Scroll architecture ──
    // Wrapper `fixed inset-0` so it pins to the visual viewport on
    // every device — body has nothing to rubber-band. Footer sits
    // OUTSIDE the scrollable inner div, so the user can never
    // scroll past it (no DOM space below the footer at all). Scroll
    // lives on the inner `flex-1 overflow-y-auto` div.
    <div data-atmosphere="auth" className="fixed inset-0 flex flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex min-h-full w-full max-w-[1240px] flex-col px-6 pt-5 sm:px-8 sm:pt-6 lg:px-12 lg:pt-7">

        {/*
          Header — sign-in link only.

          The hero below renders the canonical animated gradient
          wordmark as this page's brand asset. Any logo in the
          header competes with it, so we omit the logo entirely
          and let the hero own the brand moment. Mirrors the
          `/invite` page header pattern.
        */}
        <header className="flex items-center justify-end">
          <Link
            href="/"
            className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:underline"
          >
            Sign in <span aria-hidden>→</span>
          </Link>
        </header>

        {/*
          Editorial column — vertically centred between header and
          footer. `my-auto` works because the parent is flex-col + flex-1.
        */}
        <main className="my-auto py-10 sm:py-14 lg:py-16">
          <div className="mx-auto w-full max-w-[36rem] text-center sm:max-w-[40rem]">

            {/*
              Hero wordmark — the canonical animated gradient brand
              treatment, same one used on `/` and `/invite`.

              Sizing uses `clamp()` so the wordmark scales fluidly
              across viewport widths instead of stepping at Tailwind
              breakpoints. The previous breakpoint-stepped recipe
              produced a visible "dip" in the sm→lg range where the
              wordmark felt small relative to the content column.
              Clamp keeps the wordmark reading as the page's hero
              asset at every width.
            */}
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
                  preset (`h-7 md:h-8`) silently overrides the clamp
                  at md+ because tailwind-merge can't resolve a base
                  utility against a responsive one in the same
                  property group. See `/invite` for the same pattern.
                */}
                <BrandLogo
                  variant="navbar"
                  tone="gradient"
                  size="sm"
                  className="h-[clamp(5.5rem,9vw,6.5rem)]"
                  alt=""
                />
              </Link>
            </div>

            <p className="mt-9 font-mono text-[0.6875rem] uppercase tracking-[0.22em] text-muted-foreground sm:mt-11 animate-reveal animate-reveal-delay-1">
              {eyebrow}
            </p>

            <h1 className="product-title mt-3 text-balance text-[2rem] sm:text-[2.5rem] lg:text-[2.75rem] animate-reveal animate-reveal-delay-1">
              {title}
            </h1>

            <p className="mx-auto mt-5 max-w-[34rem] text-pretty text-[0.9375rem] leading-relaxed text-foreground-soft sm:mt-6 sm:text-base animate-reveal animate-reveal-delay-2">
              {body}
            </p>

            {/*
              Primary action — the CTA card carries the account type
              forward as `?accountType=` so the invite form preselects
              the right segment without making the user repeat themselves.
            */}
            <div className="mx-auto mt-9 max-w-[28rem] text-left sm:mt-11 animate-reveal animate-reveal-delay-2">
              <GatewayCtaCard
                href={`/invite?accountType=${accountType}`}
                eyebrow="Early access"
                title="Join the early invite list."
              />
            </div>

            <div className="mt-7 sm:mt-9 animate-reveal animate-reveal-delay-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:underline"
              >
                <span aria-hidden>←</span> Back to Artistrí
              </Link>
            </div>

          </div>
        </main>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
