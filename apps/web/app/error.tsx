'use client';

import Link from 'next/link';
import { useEffect } from 'react';

import { BrandLogo } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { PublicFooter } from '@/components/public/public-footer';

/**
 * Root error boundary for the App Router.
 *
 * Catches every unhandled error thrown during render OR inside a
 * Server Action that bubbles up past the route — i.e. the cases
 * that previously rendered Next.js's bare "Application error"
 * white screen.
 *
 * # Posture
 *
 * - Branded, calm, editorial. The whole point is that a beta
 *   visitor never sees raw "Application error" again. The page
 *   acknowledges the failure, offers a retry, and gives them a
 *   way back to the brand surface.
 * - Layout uses the same `fixed inset-0` shell as `/invite` and
 *   `/signup` so the footer stays anchored and iOS can't
 *   rubber-band past it.
 * - Logs the error to the console with `error.digest` so the team
 *   can correlate a user report ("I saw error 7f2…") to the
 *   server-side log line.
 *
 * # Boundary scope
 *
 * This file catches everything under the root layout. The deeper
 * `app/global-error.tsx` is the *secondary* safety net used only
 * when the root layout itself fails to render (e.g. a font load
 * error, an exception in a layout-level provider). They are not
 * redundant — together they guarantee SOMETHING branded renders
 * regardless of where the failure originates.
 */
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[app/error] uncaught render or action error', {
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  return (
    <div className="fixed inset-0 flex flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex min-h-full w-full max-w-[1240px] flex-col px-6 pt-5 sm:px-8 sm:pt-6 lg:px-12 lg:pt-7">
          <header className="flex items-center justify-end">
            <Link
              href="/"
              className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:underline"
            >
              Back to Artistrí <span aria-hidden>→</span>
            </Link>
          </header>

          <main className="my-auto py-12 sm:py-16">
            <div className="mx-auto w-full max-w-[34rem] text-center">
              <div className="flex justify-center">
                <Link
                  href="/"
                  aria-label="Artistrí home"
                  className="inline-flex items-center rounded-sm transition-opacity duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <BrandLogo
                    variant="navbar"
                    tone="gradient"
                    size="sm"
                    className="h-[clamp(4.5rem,8vw,6.25rem)]"
                    alt=""
                  />
                </Link>
              </div>

              <p className="mt-9 font-mono text-[0.6875rem] uppercase tracking-[0.22em] text-muted-foreground">
                Something went sideways
              </p>

              <h1 className="product-title mt-3 text-balance text-[1.875rem] leading-[1.08] sm:text-[2.375rem] lg:text-[2.5rem]">
                We hit a snag.
              </h1>

              <p className="mx-auto mt-4 max-w-[28rem] text-pretty text-[0.9375rem] leading-relaxed text-foreground-soft sm:text-base">
                The page ran into an unexpected error. Your data wasn&apos;t
                lost — just try again, or head back to Artistrí.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <Button onClick={reset} variant="primary" size="md">
                  Try again
                </Button>
                <Button asChild variant="ghost" size="md">
                  <Link href="/">Back to Artistrí</Link>
                </Button>
              </div>

              {/*
                Surface the Next.js error digest so a user reporting
                this in the wild can quote it back to support. Vercel
                logs the same digest server-side so we can correlate.
              */}
              {error.digest ? (
                <p className="mt-9 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground/70">
                  Reference {error.digest}
                </p>
              ) : null}
            </div>
          </main>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
