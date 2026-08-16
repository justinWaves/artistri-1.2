import Link from 'next/link';
import { collectionQueries, workQueries } from '@artistri/db';
import { CollectionCard } from '@/components/collection-card';
import { WorkCard } from '@/components/work-card';
import { Button } from '@/components/ui/button';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { Surface } from '@/components/ui/surface';
import { getSupabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'What is Artistrí',
  description:
    'A curated home for human-authored music, visual art, film, and objects — presented through the person, process, and story that made them.',
};

/**
 * Welcome / "what is Artistrí" page.
 *
 * This was the original cinematic marketing homepage. It moved to /welcome
 * when `/` became the auth gateway. Linked from the gateway footer
 * ("What is Artistrí") and from the editorial site header.
 *
 * Strategy:
 *   - Cinematic hero + atmospheric backdrop.
 *   - Real curated collection preview, fetched from Supabase, with graceful
 *     fallback if Supabase isn't reachable (e.g. local dev without env).
 *   - Three pillars expressing the product thesis.
 *   - Statement section as a quotable manifesto.
 *   - Final invitation.
 */
export default async function WelcomePage() {
  const { featuredCollection, latestWorks } = await loadHomeData();

  return (
    <>
      <Hero hasWorkPreview={latestWorks.length > 0} latestWorks={latestWorks} />
      <Pillars />
      <Statement />
      {featuredCollection && (
        <FeaturedCollection
          collection={featuredCollection}
          workCount={latestWorks.length}
        />
      )}
      <FinalInvitation />
    </>
  );
}

/**
 * Best-effort home data fetch. The homepage must always render — if Supabase
 * is unreachable (missing env vars, network failure, RLS quirk) we fall back
 * to an empty state. The hero and pillars carry the page on their own.
 */
async function loadHomeData() {
  try {
    const supabase = await getSupabaseServer();
    const [featuredCollection, latestWorks] = await Promise.all([
      collectionQueries
        .getFeaturedCollections(supabase, { limit: 1 })
        .then((cs) => cs[0] ?? null)
        .catch(() => null),
      workQueries.getDiscoveryItems(supabase, { limit: 3 }).catch(() => []),
    ]);
    return { featuredCollection, latestWorks };
  } catch {
    return {
      featuredCollection: null,
      latestWorks: [] as Awaited<ReturnType<typeof workQueries.getDiscoveryItems>>,
    };
  }
}

/* -------------------------------------------------------------------------- */
/* Hero                                                                       */
/* -------------------------------------------------------------------------- */

function Hero({
  hasWorkPreview,
  latestWorks,
}: {
  hasWorkPreview: boolean;
  latestWorks: Awaited<ReturnType<typeof workQueries.getDiscoveryItems>>;
}) {
  return (
    <section className="relative overflow-hidden">
      {/*
       * Atmospheric layers — a smoky red bloom + a soft ambient wash,
       * both drifting on an 18s loop. Reduced-motion safe via globals.css.
       */}
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-rose-smoke opacity-90 animate-drift" />
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-aurora-soft opacity-70" />

      <div className="container-page grid gap-16 pt-24 pb-28 md:grid-cols-12 md:pt-36 md:pb-36 lg:gap-20">
        <div className="md:col-span-7 lg:col-span-7 animate-reveal">
          <div className="flex items-center gap-3">
            {/* Red brand slash — small, deliberate, premium. */}
            <span
              aria-hidden
              className="inline-block h-px w-8 bg-brand-red"
            />
            <SectionEyebrow>Curated · Invite-only · Human-authored</SectionEyebrow>
          </div>

          <h1 className="display-title display-title-hero mt-7 text-4xl md:text-7xl lg:text-[5.5rem]">
            Discover art with a real maker behind it.
          </h1>

          <p className="mt-8 max-w-prose text-lg leading-relaxed text-foreground-soft text-pretty md:text-xl">
            Music, visual art, film, and objects — presented through the person, the process,
            and the story that made them. No algorithm. No infinite feed.{' '}
            <span className="font-medium text-foreground">Just work that means something.</span>
          </p>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <Button asChild size="lg" variant="primary" className="cta-sheen">
              <Link href="/app/discover">Explore the collection</Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link href="/apply">Apply as a creator →</Link>
            </Button>
          </div>
        </div>

        {hasWorkPreview && (
          <div className="hidden md:col-span-5 md:block lg:col-span-5">
            <FloatingWorkCluster items={latestWorks} />
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Decorative floating cluster — three real works arranged in a slight
 * fanned stack, with provenance labels. Click-through is intentionally
 * disabled here; the discovery page is one click away via the CTA.
 */
function FloatingWorkCluster({
  items,
}: {
  items: Awaited<ReturnType<typeof workQueries.getDiscoveryItems>>;
}) {
  // Use up to 3, the cluster is designed for exactly that.
  const top = items.slice(0, 3);
  const positions = [
    'translate-x-0 translate-y-0 rotate-[-2deg] z-30 scale-100',
    'translate-x-12 translate-y-10 rotate-[3deg] z-20 scale-95',
    'translate-x-24 translate-y-20 rotate-[-1deg] z-10 scale-90',
  ];

  return (
    <div className="relative h-[520px] w-full">
      {top.map((item, i) => (
        <div
          key={item.work.id}
          aria-hidden
          className={`absolute left-0 top-0 w-[68%] transition-transform duration-700 ease-editorial ${positions[i]} animate-reveal animate-reveal-delay-${i + 1}`}
          style={{ animationDelay: `${120 + i * 120}ms` }}
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg border border-border bg-card shadow-floating">
            {item.cover_media?.public_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.cover_media.public_url}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-bronze-glow" />
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/60 via-foreground/15 to-transparent p-4">
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-background/70">
                {item.work.medium.replace('_', ' ')}
              </p>
              <p className="mt-1 font-semibold text-lg leading-tight text-background">
                {item.work.title}
              </p>
              <p className="mt-0.5 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-background/60">
                {item.creator.artist_name}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Pillars                                                                    */
/* -------------------------------------------------------------------------- */

const PILLARS = [
  {
    index: '01',
    title: 'Authorship, visible.',
    body: 'Every work is bound to a real person, with a real story and a real process. Names, hands, and intent come first.',
    accent: 'red',
  },
  {
    index: '02',
    title: 'Curation before algorithm.',
    body: "We choose what goes on the home page. Slowly. With care. Without ranking signals or personalization games.",
    accent: 'bronze',
  },
  {
    index: '03',
    title: 'Connection before commerce.',
    body: 'The work and the story are the product. Buying is optional. The shop is a footnote, not the front door.',
    accent: 'verdigris',
  },
] as const;

/**
 * Map a pillar's accent name to the hairline color used above its title.
 * Red is the primary brand voice; bronze and verdigris are secondary.
 */
const pillarAccentClass: Record<(typeof PILLARS)[number]['accent'], string> = {
  red: 'bg-brand-red',
  bronze: 'bg-bronze',
  verdigris: 'bg-verdigris',
};

function Pillars() {
  return (
    <section className="border-t border-border/50">
      <div className="container-page py-24 md:py-32">
        <SectionEyebrow>Three commitments</SectionEyebrow>
        <h2 className="mt-4 max-w-3xl font-semibold text-3xl leading-[1.1] tracking-display text-foreground text-balance md:text-5xl">
          What Artistrí is for.
        </h2>

        <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          {PILLARS.map((p, i) => (
            <div
              key={p.index}
              className={`relative animate-reveal animate-reveal-delay-${(i + 1) as 1 | 2 | 3}`}
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <span
                aria-hidden
                className={`block h-px w-12 origin-left scale-x-100 ${pillarAccentClass[p.accent]}`}
              />
              <p className="mt-5 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
                {p.index}
              </p>
              <h3 className="mt-3 font-semibold text-2xl leading-tight tracking-display text-foreground md:text-3xl">
                {p.title}
              </h3>
              <p className="mt-4 leading-relaxed text-foreground-soft text-pretty">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Statement                                                                  */
/* -------------------------------------------------------------------------- */

function Statement() {
  return (
    <section className="relative border-t border-border/50">
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-bronze-glow opacity-40" />

      <div className="container-page py-32 md:py-40">
        <div className="mx-auto max-w-4xl text-center">
          <SectionEyebrow>The thesis</SectionEyebrow>
          <p className="display-title display-title-hero mt-8 text-4xl md:text-6xl lg:text-7xl">
            The internet has enough{' '}
            <span className="italic text-foreground-soft">generic</span>.
          </p>
          <p className="mx-auto mt-10 max-w-prose text-lg leading-relaxed text-foreground-soft text-pretty md:text-xl">
            Artistrí is for the people still making things by hand, with intention.
            We curate carefully, we move slowly, and we put the artist on the placard —
            not the platform.
          </p>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Featured collection                                                         */
/* -------------------------------------------------------------------------- */

function FeaturedCollection({
  collection,
  workCount,
}: {
  collection: { slug: string; title: string; description?: string | null };
  workCount: number;
}) {
  return (
    <section className="border-t border-border/50">
      <div className="container-page py-24 md:py-32">
        <CollectionCard
          variant="feature"
          collection={{
            slug: collection.slug,
            title: collection.title,
            description: collection.description ?? null,
          }}
          itemCount={workCount > 0 ? workCount : undefined}
        />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Final invitation                                                           */
/* -------------------------------------------------------------------------- */

function FinalInvitation() {
  return (
    <section className="border-t border-border/50">
      <div className="container-page py-24 md:py-32">
        <Surface
          variant="glass"
          padding="lg"
          className="relative overflow-hidden text-center"
        >
          <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-red-glow opacity-60" />

          <SectionEyebrow>Begin</SectionEyebrow>
          <h2 className="display-title mx-auto mt-4 max-w-3xl text-3xl md:text-5xl">
            Find someone here you want to follow for years.
          </h2>
          <p className="mx-auto mt-6 max-w-prose text-foreground-soft text-pretty">
            A small number of new pieces are added every Monday. No infinite scroll.
            No engagement metrics. Just curated work, slowly.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" variant="luxury">
              <Link href="/app/discover">Begin discovering</Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link href="/about">Read the thesis</Link>
            </Button>
          </div>
        </Surface>
      </div>
    </section>
  );
}
