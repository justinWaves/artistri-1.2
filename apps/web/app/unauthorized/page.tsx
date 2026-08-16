import Link from 'next/link';
import type { Metadata } from 'next';
import { BrandLogo } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';

export const metadata: Metadata = {
  title: 'Not authorized',
  description:
    'Your account does not have access to this workspace yet.',
};

/**
 * /unauthorized — shown when a signed-in profile tries to reach
 * a workspace dashboard their role does not yet permit.
 *
 * Specifically reached from `requireAdmin()` and
 * `requireDashboardRole('admin' | 'creator', ...)` in
 * `lib/auth/dashboard.ts`. Anonymous traffic on protected routes
 * is sent to the gateway by the middleware, never here.
 *
 * The copy is intentionally calm. Admin/creator gating is part of
 * the product's editorial cadence, not a security event from the
 * user's perspective. We give them clear next moves: back to the
 * public discovery feed, or apply for the lane they wanted.
 */
export default function UnauthorizedPage() {
  return (
    <main className="min-h-[100svh] bg-background">
      <div className="container-reading py-16 md:py-24">
        <Link
          href="/"
          aria-label="Artistrí home"
          className="inline-flex items-center rounded-sm transition-opacity duration-200 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <BrandLogo variant="navbar" priority />
        </Link>

        <section className="mt-16 max-w-xl animate-reveal">
          <SectionEyebrow>Not yet</SectionEyebrow>
          <h1 className="display-title mt-5 text-4xl md:text-5xl">
            That workspace is not open to your account.
          </h1>

          <p className="mt-8 text-lg leading-relaxed text-foreground-soft text-pretty">
            The page you tried to reach is reserved for accounts in
            another lane — Creator, Curator, Venue, or the Artistrí
            team. If you believe you should have access, reply to your
            most recent invitation email and we will look into it.
          </p>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Button asChild variant="primary" size="md">
              <Link href="/app/discover">Back to discovery</Link>
            </Button>
            <Button asChild variant="ghost" size="md">
              <Link href="/apply">Apply as a creator</Link>
            </Button>
            <Button asChild variant="ghost" size="md">
              <Link href="/apply/curator">Apply as a curator</Link>
            </Button>
            <Button asChild variant="ghost" size="md">
              <Link href="/apply/venue">Apply as a venue</Link>
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
