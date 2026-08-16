import type { Metadata } from 'next';
import Link from 'next/link';
import { BrandLogo } from '@/components/brand';

export const metadata: Metadata = {
  title: 'Coming soon',
  description: 'The Artistrí app is being rebuilt. Check back soon.',
};

/**
 * Catch-all fallback for every path that used to point into the
 * authenticated product (the former `/app/*` dashboard, Channel, and
 * role workspaces). Those surfaces were retired; this route now owns
 * the entire `/app/*` path space so old links, bookmarks, redirects,
 * and nav entries land somewhere calm instead of 404ing.
 */
export default function ComingSoonPage() {
  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-background px-6">
      <div className="flex flex-col items-center text-center">
        <Link
          href="/"
          aria-label="Artistrí home"
          className="inline-flex items-center rounded-sm transition-opacity duration-200 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <BrandLogo variant="wordmark" size="lg" priority />
        </Link>

        <p className="mt-8 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
          Coming soon
        </p>
      </div>
    </main>
  );
}
