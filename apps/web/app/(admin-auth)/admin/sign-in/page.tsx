import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { canAccessAdmin } from '@artistri/auth';
import { BrandLogo } from '@/components/brand';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { getAuthContext } from '@/lib/auth/session';
import { parseSafeRedirect } from '@/lib/auth/safe-redirect';
import { AdminSignInForm } from './admin-sign-in-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin sign-in',
  description:
    'Sign in to the Artistrí admin workspace.',
  robots: { index: false, follow: false },
};

interface AdminSignInPageProps {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}

/**
 * `/admin/sign-in` — dedicated entry point for the Artistrí team.
 *
 * Lives in the sibling `(admin-auth)` route group so it does NOT
 * inherit `(admin)/layout.tsx` (which gates everything behind an
 * authenticated admin role — a chicken-and-egg problem for a
 * sign-in page). The route still resolves to `/admin/sign-in`
 * because Next.js route groups don't add to the URL.
 *
 * Routing rules:
 *   - Already signed in as admin? → bounce to `safeRedirect ?? /admin`.
 *   - Already signed in as a non-admin? → bounce to /unauthorized.
 *   - Otherwise → render the admin form.
 *
 * Layout intent: deliberately *unlike* the consumer gateway. No
 * brand panel, no pathway cards, no sweeping landing copy. A
 * single quiet card centered in the viewport, with the brand
 * icon (not the wordmark) and an "Artistrí Admin" eyebrow as the
 * only ornament. This is back-of-house — a tool, not a marketing
 * surface. Restraint is the brief.
 *
 * The "Not an admin? Work with us" link points at `/careers` so
 * accidental visitors have a graceful exit toward the public
 * hiring surface (currently a "soon" placeholder).
 */
export default async function AdminSignInPage({
  searchParams,
}: AdminSignInPageProps) {
  const { redirect: redirectParam, error: callbackError } = await searchParams;

  const safeRedirect = parseSafeRedirect(redirectParam);

  const auth = await getAuthContext();
  if (auth.profile_id) {
    if (canAccessAdmin(auth.role)) {
      redirect(safeRedirect ?? '/admin');
    }
    redirect('/unauthorized');
  }

  return (
    <main className="relative min-h-[100svh] bg-canvas text-foreground">
      {/*
       * Theme toggle floats in the top-right so the centered card
       * stays visually clean. Consumer gateway uses a full nav
       * header — we deliberately do NOT, because admins should
       * never confuse this surface for a public landing.
       */}
      <div className="absolute right-4 top-4 z-10 md:right-6 md:top-6">
        <ThemeToggle />
      </div>

      {/*
       * Single centered card. Small max-width (`max-w-sm`) keeps
       * it visually distinct from any consumer surface — there is
       * no two-column layout, no right panel, no editorial copy.
       * Vertically centered via `min-h-[100svh] flex items-center`.
       *
       * Surface choice — `bg-background-elev`:
       *   We deliberately do NOT use `bg-paper` here. `--paper`
       *   stays a light cream in BOTH modes (it's a paper-on-dark
       *   callout token), but `--foreground` flips to near-white
       *   in dark mode, which would land light text on a light
       *   card. `--background-elev` properly inverts with the
       *   active mode (slightly lighter than the page in light,
       *   slightly lighter than the dark page in dark) so the
       *   `text-foreground` + `Input` (also `bg-background-elev`)
       *   combinations stay legible in both themes. Same surface
       *   the consumer `/sign-in` page uses for its form card.
       */}
      <div className="flex min-h-[100svh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="rounded-lg border border-border bg-background-elev px-7 py-9 shadow-soft md:px-9 md:py-11">
            {/*
             * Brand icon (not the wordmark). Wrapped in a link so
             * accidental visitors can escape to the public site.
             * Centered above the form for symmetry — this is the
             * only decorative element on the page.
             */}
            <div className="flex justify-center">
              <Link
                href="/"
                aria-label="Artistrí home"
                className="inline-flex rounded-sm transition-opacity duration-200 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <BrandLogo variant="icon" priority />
              </Link>
            </div>

            <p className="mt-6 text-center font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
              Artistrí Admin
            </p>
            <h1 className="mt-2 text-center font-sans text-2xl font-semibold leading-tight tracking-tight text-foreground">
              Sign in.
            </h1>

            {callbackError && (
              <p
                role="alert"
                className="mt-6 rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
              >
                {callbackError}
              </p>
            )}

            <div className="mt-8">
              <AdminSignInForm redirectTo={safeRedirect ?? '/admin'} />
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-foreground-soft">
            Not an admin?{' '}
            <Link
              href="/careers"
              className="text-foreground underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:underline"
            >
              Work with us →
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
