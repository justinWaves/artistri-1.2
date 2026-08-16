import Link from 'next/link';
import type { Metadata } from 'next';
import { BrandLogo } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';

export const metadata: Metadata = {
  title: 'Work with us',
  description:
    'Roles at Artistrí — building the premium home for human-authored culture.',
};

/**
 * `/careers` — recruitment landing.
 *
 * Currently a "soon" placeholder linked from `/admin/sign-in` ("Not
 * an admin? Work with us"). When the team is ready to hire publicly
 * this surface becomes the canonical careers page; until then it
 * gives accidental visitors a graceful exit and signals that the
 * platform is staffed by humans, not a faceless company.
 *
 * TODO(careers): Replace with a real roles list (Lever / Greenhouse
 * embed or hand-rolled cards) once the founders open the first
 * external position. The route is hard-linked from the admin sign-
 * in page — keep `/careers` stable.
 */
export default function CareersPage() {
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
          <SectionEyebrow>Work with us</SectionEyebrow>
          <h1 className="display-title mt-5 text-4xl md:text-5xl">
            Roles open soon.
          </h1>

          <p className="mt-8 text-lg leading-relaxed text-foreground-soft text-pretty">
            Artistrí is a small team building a premium home for
            human-authored culture. We&apos;ll post our first
            external roles here as the team grows. If you make
            things, write things, ship things, or notice things —
            we&apos;d like to know you exist.
          </p>

          <p className="mt-4 text-base leading-relaxed text-foreground-soft text-pretty">
            For now, the fastest signal is a short note to{' '}
            <a
              href="mailto:hello@artistriapp.com"
              className="text-foreground underline-offset-4 hover:underline"
            >
              hello@artistriapp.com
            </a>
            {' '}with a sentence about what you&apos;d want to work on
            and one or two things you&apos;ve made or shipped that
            you&apos;re proud of.
          </p>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Button asChild variant="primary" size="md">
              <Link href="mailto:hello@artistriapp.com">
                Send a note
              </Link>
            </Button>
            <Button asChild variant="ghost" size="md">
              <Link href="/welcome">What is Artistrí?</Link>
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
