import { PublicFooter } from '@/components/public/public-footer';

import { AuthPanel } from './auth-panel';
import { BrandPanel } from './brand-panel';

interface AuthGatewayProps {
  /** Same-origin path passed through to the form. */
  redirectTo?: string;
  /** Surface error from /auth/callback bounces. */
  callbackError?: string;
}

/**
 * Root auth gateway shell — viewport-locked at every breakpoint.
 *
 * # Why locked on mobile too (2026-05-17)
 *
 * Earlier versions used `min-h-dvh` on mobile so the document
 * could grow with content. Two problems on iPhone:
 *
 *   1. Overscroll exposed a dark gap below the footer because
 *      the document was taller than the visual viewport.
 *   2. The page scrolled at all — but the entire surface (logo +
 *      form + CTA + footer) already fits inside a standard phone
 *      viewport, so any scroll affordance read as a bug.
 *
 * # Why `position: fixed` (not just `h-dvh overflow-hidden`)
 *
 * `overflow-hidden` on a wrapper `<div>` does NOT stop iOS Safari
 * from rubber-banding the document body. The user can still drag
 * the page and reveal a dark band below the footer — the body
 * background showing through the elastic bounce. Locking only the
 * wrapper's own overflow is not enough; the body itself has to
 * have nothing to rubber-band.
 *
 * Solution: take the gateway wrapper out of document flow entirely
 * with `position: fixed; inset: 0`. The body now contains no
 * scrollable content (the wrapper is detached from flow), so iOS
 * has nothing to elasticity-scroll. `dvh` is keyboard-aware on
 * modern iOS Safari so input focus still resolves correctly.
 *
 * # Structure
 *
 *   - Outer wrapper: `fixed inset-0 overflow-hidden` — never scrolls,
 *     pinned to the visual viewport on every breakpoint.
 *   - Inner grid: `h-full grid-rows-[1fr_auto]` — main + footer.
 *   - Each panel: `min-h-0 overflow-hidden` so the grid can shrink
 *     them to fit the locked viewport (without `min-h-0`, intrinsic
 *     content forces the row taller than its track).
 *   - Brand panel: hidden below `lg` via its own classes, kept in
 *     the tree so SSR-rendered HTML matches client hydration.
 *
 * The `ThemeToggle` lives in the footer on desktop and in the auth-
 * panel header on mobile (see PublicFooter / AuthPanel).
 */
export function AuthGateway({ redirectTo, callbackError }: AuthGatewayProps) {
  return (
    // Single ink/paper world — the canonical auth atmosphere lives
    // on the shell so both panels share one background, and the
    // right side never reads as a separate gray/plum app surface.
    //
    // `fixed inset-0` is intentional — see component JSDoc.
    // Detaches the gateway from document flow so iOS Safari has
    // nothing to rubber-band below the footer.
    <div className="fixed inset-0 overflow-hidden bg-background bg-artistri-auth">
      <div className="grid h-full grid-rows-[1fr_auto]">
        <main className="grid min-h-0 grid-cols-1 lg:grid-cols-[44%_56%]">
          {/* Left / mobile-full panel. */}
          <section className="relative flex min-h-0 flex-col overflow-hidden">
            <AuthPanel redirectTo={redirectTo} callbackError={callbackError} />
          </section>

          {/* Right brand panel — hidden below lg via its own classes,
              kept here in the tree so SSR-rendered HTML matches client
              hydration. */}
          <section className="relative hidden min-h-0 flex-col overflow-hidden lg:flex">
            <BrandPanel />
          </section>
        </main>
        <PublicFooter />
      </div>
    </div>
  );
}
