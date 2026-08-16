import Link from 'next/link';
import { BrandLogo } from '@/components/brand';
import { AuthForm } from './auth-form';
import { GatewayCtaCard } from './gateway-cta-card';

interface AuthPanelProps {
  /** Pass-through for `?redirect=` so post-sign-in lands the user back. */
  redirectTo?: string;
  /** Optional callback-error text from /auth/callback bounces. */
  callbackError?: string;
}

/**
 * Left side of the gateway — and the whole surface on mobile.
 *
 * The wordmark is the brand's hero surface here, sized larger than
 * anywhere else in the app: ~h-16 on mobile (so it dominates the
 * top of the viewport), and ~h-28 on desktop (so it reads at the
 * scale the pitch-deck cover uses) — the most important asset on
 * the landing page.
 *
 * Surface architecture:
 *
 *   1. Atmosphere lives on the gateway shell (`.bg-artistri-auth`)
 *      so the left and right panels share one ink/paper world. This
 *      panel itself is transparent — the right side never reads as a
 *      separate gray/plum app surface.
 *   2. Wordmark renders with `tone="gradient" size="hero"` on this
 *      surface only (root page). Bold four-color brand palette
 *      (ivory → coral → ember → violet) with a slow ambient drift.
 *      Respects `prefers-reduced-motion` (drift stops, palette
 *      stays). See `BrandLogo` JSDoc for the full API.
 *   3. Below the form: one secondary "Create account" CTA → /signup,
 *      where the four account paths are presented as full-row
 *      editorial cards. The mobile pathway block was retired; the
 *      sign-in surface stays a single primary action.
 *
 * Mobile (< lg):
 *
 *   ┌──────────────────────────────────────┐
 *   │         [   SHIMMER WORDMARK   ]      │  ← only thing in the
 *   │                                       │     header, centered.
 *   │              Sign in.                 │
 *   │       [email + password form]         │
 *   │            [  Sign in  ]              │
 *   │                                       │
 *   │  ─────────  New to Artistrí?  ──────  │
 *   │            [  Create account  →  ]    │
 *   └──────────────────────────────────────┘
 *
 *   Theme toggle is in the footer below this surface.
 *
 * Desktop (lg+):
 *
 *   - Header is a single right-aligned wordmark (largest scale).
 *   - Pathway cards disappear (brand panel carries them).
 *   - Form is vertically centered in the column.
 *   - Shell enforces the viewport via `min-h-0 overflow-hidden`,
 *     so the panel uses `flex-1` and does NOT add its own scroll.
 */
export function AuthPanel({ redirectTo, callbackError }: AuthPanelProps) {
  return (
    <section
      aria-labelledby="gateway-heading"
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-transparent"
    >
      {/*
        Composition rule: the wordmark + form + CTA card are ONE
        composed group, vertically centered in the column. This
        mirrors the brand panel on the right (`flex-col justify-
        center gap-…`) so the two halves of the gateway feel like
        siblings rather than left=top-anchored / right=centered.

        The previous layout placed the wordmark at the top and only
        centered the form-block below it — fine in isolation, but
        next to the centered brand panel it read as off-balance and
        glued the wordmark to the top edge of the column.

        Padding (`py-10 sm:py-12 lg:py-12`) acts as a minimum-edge
        guarantee: when content fits, `justify-center` takes over;
        when content overflows on a very short viewport, the padding
        still keeps the wordmark off the top edge.

        Gap (`gap-12 sm:gap-14 lg:gap-16`) controls the rhythm
        between the wordmark and the form below it — replaces the
        previous `mt-12 sm:mt-14 lg:mt-0` margin so the spacing
        rule lives in one place and stays consistent across
        breakpoints.
      */}
      {/*
        Gap tightened across two passes (gap-12→9→7 on mobile, etc.)
        to pull the wordmark and form into one composed vertical beat
        without crowding either object. Dark mode reads unchanged at
        this density because the ambient gradient carries the
        connection; light mode benefits most from the tighter rhythm
        since the warm-paper background drops the chrome contrast that
        previously implied grouping.
      */}
      <div className="relative z-10 mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center gap-7 px-6 py-10 sm:gap-8 sm:px-8 sm:py-12 lg:gap-9 lg:px-0 lg:py-12">
        {/*
          Wordmark-only header. With the theme toggle moved to
          PublicFooter, this header has a single child and
          `justify-center` is the only alignment rule needed.
          Form below is column-width and shares the centerline.
        */}
        <header className="flex items-center justify-center">
          <Link
            href="/"
            aria-label="Artistrí home"
            className="inline-flex items-center rounded-sm transition-opacity duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <BrandLogo
              variant="navbar"
              tone="gradient"
              size="hero"
              priority
            />
          </Link>
        </header>

        {/* Form block. Spacing from wordmark is owned by the parent
            `gap-…`. Internal rhythm (form → divider+CTA) stays
            here via `mt-10` on the divider/CTA group. */}
        <div className="flex flex-col">
          {/*
            No visible heading by design.

            The wordmark above is the brand statement, the field
            labels (`EMAIL`, `PASSWORD`) tell the user what to type,
            and the button reads "Sign in." Adding a sentence-cased
            "Sign in." between them communicates nothing the rest
            of the surface isn't already saying — it just adds
            visual noise and competes with the field labels (which
            are uppercase mono and feel more designed than any
            heading we can put here).

            This matches the grammar used by Linear, Vercel,
            Cursor, Stripe Sigma, and Apple ID: the wordmark + form
            + primary action is sufficient. The wordmark IS the
            heading.

            We keep an `<h1>` for accessibility — `aria-labelledby
            ="gateway-heading"` on the section needs a real heading
            to point at, and a sr-only h1 also keeps the document
            outline well-formed for screen readers and SEO. Use the
            full phrase ("Sign in to Artistrí") here since the
            visual context is gone.
          */}
          <h1 id="gateway-heading" className="sr-only">
            Sign in to Artistrí
          </h1>

          {callbackError ? (
            <div
              role="alert"
              className="mb-4 rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm leading-relaxed text-destructive"
            >
              {callbackError}
            </div>
          ) : null}

          <div className="animate-reveal animate-reveal-delay-1">
            <AuthForm redirectTo={redirectTo} />
          </div>

          {/* Single secondary path: account creation. The four
              account types are presented as editorial cards on
              /signup so the sign-in surface stays uncluttered.
              `<GatewayCtaCard>` carries the affordance: drifting
              accent rail, hover lift, arrow translate. */}
          <div className="mt-10 animate-reveal animate-reveal-delay-2">
            <div className="flex items-center gap-3" aria-hidden>
              <span className="h-px flex-1 bg-border-clay/50" />
              <span className="font-mono text-[0.625rem] uppercase tracking-[0.22em] text-muted-foreground">
                New to Artistrí?
              </span>
              <span className="h-px flex-1 bg-border-clay/50" />
            </div>

            <GatewayCtaCard
              href="/signup"
              eyebrow="Create account"
              title="Request an invite."
              className="mt-5"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
