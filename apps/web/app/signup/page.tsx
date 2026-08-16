import Link from 'next/link';
import { redirect } from 'next/navigation';

import { BrandLogo } from '@/components/brand';
import { PublicFooter } from '@/components/public/public-footer';
import {
  MobileContinueBar,
  SignupModePreview,
  SignupModeProvider,
  SignupModeSelector,
} from '@/components/signup';
import { getAuthContext } from '@/lib/auth/session';
import { canonicalizeInviteCode } from '@/lib/invite/codes';

export const metadata = {
  title: 'Choose your mode — Artistrí',
  description: 'One role to start — you can hold more over time.',
};

interface SignupChoicePageProps {
  searchParams: Promise<{ invite?: string }>;
}

/**
 * `/signup` — the account-mode decision studio.
 *
 * # Page shell
 *
 * Outer wrapper has **no own background** — the page inherits the
 * canonical `body` solid + `body::before` fixed atmospheric gradient
 * from `globals.css` (page-level gradients stretch on scroll and
 * reveal seams, so the atmosphere lives on `body` instead).
 *
 * The shell uses `min-h-dvh` so it always fills the visual viewport
 * (`100dvh` accounts for mobile browser chrome — unlike `100vh` which
 * over-counts on iOS Safari). Header + grid + footer are flex-laid;
 * the grid is the flex-1 child so the footer is pinned to the bottom.
 *
 * # Layout — desktop (lg+)
 *
 *   ┌────────────────────────────────────────────────────────────────┐
 *   │  [LOGO]                                          [SIGN IN →]   │
 *   ├──────────────────────────────┬─────────────────────────────────┤
 *   │  CREATE ACCOUNT              │     (deliberate negative space) │
 *   │  Choose your mode.           │                                 │
 *   │  Subcopy...                  │                                 │
 *   ├──────────────────────────────┼─────────────────────────────────┤
 *   │  ┌────────────────────────┐  │  ┌─────────────┬─────────────┐  │
 *   │  │  preview (active mode) │  │  │  Collector  │  Creator    │  │
 *   │  │                        │  │  ├─────────────┼─────────────┤  │
 *   │  │                        │  │  │  Curator    │  Venue      │  │
 *   │  └────────────────────────┘  │  └─────────────┴─────────────┘  │
 *   ├──────────────────────────────┴─────────────────────────────────┤
 *   │  TERMS · PRIVACY        © ARTISTRÍ           [☀ ⊙ ☾]            │
 *   └────────────────────────────────────────────────────────────────┘
 *
 * Critical alignment rule: **the top edge of the preview card on the
 * left lines up exactly with the top edge of the selector grid on the
 * right.** Achieved by placing both into the same grid row (row 2)
 * with `lg:items-start`. The intro (row 1, col 1) sits opposite an
 * empty cell (row 1, col 2) — the negative space is intentional and
 * gives the H1 room to breathe.
 *
 * Container caps at 1240px so the composition reads as a wide
 * editorial spread, not a SaaS modal. Grid columns use the asymmetric
 * ratio `[minmax(0,0.95fr)  minmax(0,0.8fr)]` — the left column is
 * slightly wider to give the editorial copy + preview image their
 * weight; the right is the focused interaction surface.
 *
 * # Layout — mobile (< lg)
 *
 *   [LOGO]                                          [SIGN IN →]
 *   CREATE ACCOUNT
 *   Choose your mode.
 *   Subcopy...
 *
 *   [ Collector ][ Creator ]
 *   [ Curator   ][ Venue   ]
 *
 *   ┌────────────────────┐
 *   │  preview (active)  │
 *   │  (no inline CTA)   │
 *   └────────────────────┘
 *
 *   ─────────────────────────
 *   [ Continue as Venue  → ]   ← sticky mobile primary CTA
 *   ─────────────────────────
 *
 *   TERMS · PRIVACY · © · [☀ ⊙ ☾]
 *
 * Mobile gaps are tightened so the page fits inside a standard
 * iPhone viewport without dead-scroll. A sticky `MobileContinueBar`
 * sits between the content column and the footer — it's the
 * primary "next step" CTA on mobile (the role cards are selectors,
 * not links, at this breakpoint). See `MobileContinueBar.tsx` for
 * sticky/safe-area details and `public-footer.tsx` for the
 * compact utility cluster below it.
 *
 * # Selector behaviour — desktop vs mobile
 *
 *   Desktop (lg+): selectors are `<Link>` cards. Hover/focus updates
 *     the preview, click navigates immediately. The user never has
 *     to chase the preview's CTA.
 *
 *   Mobile (< lg): selectors are `<button role="tab">`. Tap updates
 *     the preview only — the user reviews the preview directly below,
 *     then taps the preview's CTA pill to commit. "Look-before-leap"
 *     works on mobile because the preview is visible immediately
 *     under the selector grid.
 *
 * State for both selector instances + the preview lives in
 * `<SignupModeProvider>` (shared via React context).
 *
 * # Routes (mapped via `signup-modes.ts`)
 *
 *   Collector → /signup/collector  (placeholder until intake ships)
 *   Creator   → /apply/creator
 *   Curator   → /apply/curator
 *   Venue     → /apply/venue
 *
 * Invite deep-link: `/signup?invite=CODE` skips the mode chooser and
 * carries the code through auth into `/app/onboarding` (WS3).
 */
export default async function SignupChoicePage({
  searchParams,
}: SignupChoicePageProps) {
  const { invite } = await searchParams;
  if (invite) {
    const code = canonicalizeInviteCode(invite);
    const onboardingPath = `/app/onboarding?invite=${encodeURIComponent(code)}`;
    const auth = await getAuthContext();
    if (auth.profile_id) {
      redirect(onboardingPath);
    }
    redirect(`/?redirect=${encodeURIComponent(onboardingPath)}`);
  }

  return (
    <SignupModeProvider>
      {/*
        ── Scroll architecture ──
        Wrapper is `fixed inset-0` so it pins to the visual
        viewport on every device — body has nothing to
        rubber-band. MobileContinueBar and PublicFooter sit
        OUTSIDE the scrollable inner div, so the user can never
        scroll past them (no DOM space below the footer at all).
        Scroll lives on the inner `flex-1 overflow-y-auto` div.
      */}
      <div data-atmosphere="auth" className="fixed inset-0 flex flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {/* ── Page body (header + grid) ── */}
          <div className="mx-auto flex min-h-full w-full max-w-[1240px] flex-col px-6 pt-5 sm:px-8 sm:pt-6 lg:px-12 lg:pt-7">

          {/*
            Header — wordmark left, Sign in link right.
            No theme toggle here at any breakpoint; the footer hosts
            it for both desktop and mobile (one toggle, one home).
          */}
          <header className="flex items-center justify-between">
            <Link
              href="/"
              aria-label="Artistrí home"
              className="inline-flex items-center rounded-sm transition-opacity duration-200 hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <BrandLogo
                variant="navbar"
                priority
                className="h-9 sm:h-10 lg:h-10"
              />
            </Link>

            <Link
              href="/"
              className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:underline"
            >
              Sign in <span aria-hidden>→</span>
            </Link>
          </header>

          {/*
            Decision studio grid.
            Mobile (default, single column): intro → mobile selectors
            → preview, in DOM order.
            Desktop (lg+): two columns × two rows.
              row 1 → intro       │ (negative space)
              row 2 → preview     │ selector
            `lg:items-start` makes the row-2 cells top-align — the
            preview top edge and the selector top edge sit on the
            exact same y-axis, which is the composition's anchor.
            `lg:my-auto` vertically centers the whole grid in the
            available space between header and footer so the page
            sits inside a standard laptop viewport without scroll.
          */}
          <div
            className={[
              // Mobile: flex-col so the preview can flex-1 fill remaining space.
              // Spacing tightened — role cards are now leaner buttons and the
              // preview no longer carries a white CTA pill, so the page sits
              // lower on a standard iPhone viewport.
              'mt-4 flex flex-1 flex-col gap-4 pb-5',
              'sm:mt-6 sm:gap-6 sm:pb-7',
              // Desktop — switch back to grid, centered between header and footer
              'lg:my-auto lg:flex-none lg:grid lg:gap-y-9',
              'lg:grid-cols-[minmax(0,0.95fr)_minmax(0,0.8fr)]',
              'lg:gap-x-[clamp(3.5rem,7vw,6.5rem)]',
              'lg:items-start',
            ].join(' ')}
          >

            {/* Intro — col 1, row 1 on desktop */}
            <div className="animate-reveal lg:col-start-1 lg:row-start-1 lg:max-w-[34rem]">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.22em] text-muted-foreground sm:text-[0.6875rem]">
                Create account
              </p>
              <h1 className="product-title mt-2.5 text-[2rem] leading-[1.05] sm:mt-3 sm:text-[2.625rem] lg:text-[2.875rem] xl:text-[3rem]">
                Choose your mode.
              </h1>
              <p className="mt-2.5 max-w-md text-pretty text-[0.8125rem] leading-relaxed text-foreground-soft sm:mt-3 sm:text-[0.9375rem]">
                One role to start — you can hold more over time.
              </p>
            </div>

            {/* Mobile selectors — `select` variant. Hidden on lg. */}
            <div className="animate-reveal animate-reveal-delay-1 lg:hidden">
              <SignupModeSelector variant="select" />
            </div>

            {/*
              Preview — on mobile this wrapper is a flex column that
              takes flex-1, so the image card grows to fill all
              remaining space between the selector grid and the
              footer. The Link inside uses flex-1 (more reliable than
              h-full against a flex-computed parent).
              On desktop the wrapper is flex-none / self-stretch.
            */}
            <div className="animate-reveal animate-reveal-delay-2 flex flex-1 flex-col lg:col-start-1 lg:row-start-2 lg:flex-none lg:self-stretch">
              <SignupModePreview className="flex-1 aspect-auto min-h-0 lg:h-full" />
            </div>

            {/*
              Desktop selectors — `link` variant (Next `<Link>`,
              click navigates; hover/focus updates preview).
              Lives at row 2, col 2 with `lg:self-start` so its top
              edge matches the preview top edge. The 2 × 2 grid is
              capped at 460px so cards stay comfortable in width.
            */}
            <div className="hidden animate-reveal animate-reveal-delay-1 lg:flex lg:col-start-2 lg:row-start-2 lg:self-start lg:justify-center">
              <SignupModeSelector
                variant="link"
                className="w-full lg:max-w-[460px]"
              />
            </div>
          </div>
          </div>
        </div>

        {/*
          ── Mobile CTA ──
          Sits OUTSIDE the scrollable inner div, just above the
          footer. Always visible on mobile at the wrapper bottom
          (the wrapper itself is `fixed inset-0`, so "wrapper
          bottom" === "viewport bottom"). Hidden on lg+ where the
          role cards themselves are the navigation target. The
          component retains its `sticky bottom-0` because that's
          a no-op outside a scroll container — it just sits in
          flow at its natural position.
        */}
        <MobileContinueBar />

        {/*
          ── Footer — visible at every breakpoint ──
          The canonical public footer hosts Terms · Privacy · About ·
          Our thesis · copyright · theme toggle. Compact (~60px on
          mobile, ~50px on desktop) so it never adds dead-scroll.
        */}
        <PublicFooter />
      </div>
    </SignupModeProvider>
  );
}
