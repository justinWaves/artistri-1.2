'use client';

import Link from 'next/link';
import { useEffect } from 'react';

import { BrandLogo } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { PublicFooter } from '@/components/public/public-footer';

/**
 * Error boundary scoped to the `/invite` route.
 *
 * Why a route-specific boundary in addition to `app/error.tsx`:
 *
 *   - `/invite` is the highest-stakes public surface — real beta
 *     leads come from QR codes, business cards, and direct
 *     founder outreach. Showing them a generic "We hit a snag"
 *     wastes the moment of intent. This file gives that surface
 *     its own copy: it acknowledges the submit context and offers
 *     a concrete fallback (email the founders directly).
 *   - Resetting THIS boundary re-renders only `/invite`, which
 *     means the URL (and its `?accountType=…&source=…`
 *     attribution params) is preserved and the form re-mounts
 *     with the same defaults the visitor arrived on.
 *
 * If the failure escapes this boundary (e.g. a layout-level error
 * upstream), the root `app/error.tsx` takes over; if THAT also
 * fails, `app/global-error.tsx` is the last resort. The three
 * layers together guarantee a beta visitor never sees the bare
 * Next.js "Application error" screen.
 */
export default function InviteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[app/invite/error] uncaught render or action error', {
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

          <main className="my-auto py-10 sm:py-14">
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
                Private beta · intake
              </p>

              <h1 className="product-title mt-3 text-balance text-[1.875rem] leading-[1.08] sm:text-[2.375rem] lg:text-[2.5rem]">
                We couldn&apos;t finish your submission.
              </h1>

              <p className="mx-auto mt-4 max-w-[30rem] text-pretty text-[0.9375rem] leading-relaxed text-foreground-soft sm:text-base">
                Something failed on our end while we were saving your
                details. Try once more — if it keeps happening, reach us
                directly at{' '}
                <a
                  href="mailto:hello@artistriapp.com?subject=Invite%20list%20issue"
                  className="underline decoration-foreground-soft/40 underline-offset-2 transition-colors hover:text-foreground hover:decoration-foreground"
                >
                  hello@artistriapp.com
                </a>
                .
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <Button onClick={reset} variant="primary" size="md">
                  Try again
                </Button>
                <Button asChild variant="ghost" size="md">
                  <Link href="/">Back to Artistrí</Link>
                </Button>
              </div>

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
