import { notFound } from 'next/navigation';
import { creatorQueries } from '@artistri/db';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/empty-state';
import { WorkCard } from '@/components/work-card';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { getSupabaseServer } from '@/lib/supabase/server';

interface PageProps {
  params: Promise<{ creatorSlug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps) {
  const { creatorSlug } = await params;
  const supabase = await getSupabaseServer();
  const data = await creatorQueries.getCreatorWithWorks(supabase, creatorSlug);
  if (!data) return { title: 'Creator' };
  return { title: data.creator.artist_name };
}

export default async function CreatorPage({ params }: PageProps) {
  const { creatorSlug } = await params;
  const supabase = await getSupabaseServer();
  const data = await creatorQueries.getCreatorWithWorks(supabase, creatorSlug);
  if (!data) notFound();

  const { creator, works } = data;
  const isVerified = creator.verification_status !== 'unverified';

  return (
    <div className="container-page py-20 md:py-24">
      <header className="grid max-w-5xl gap-10 animate-reveal md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <SectionEyebrow>Creator</SectionEyebrow>
            {isVerified && <Badge variant="verified">Verified author</Badge>}
          </div>

          <h1 className="display-title mt-5 text-4xl md:text-7xl">
            {creator.artist_name}
          </h1>

          {creator.location && (
            <p className="mt-4 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
              {creator.location}
            </p>
          )}

          {creator.bio && (
            <p className="mt-8 max-w-prose text-lg leading-relaxed text-foreground-soft text-pretty">
              {creator.bio}
            </p>
          )}
        </div>
      </header>

      <section className="mt-20 md:mt-24">
        <div className="flex items-end justify-between border-b border-border/60 pb-4">
          <SectionEyebrow>Works</SectionEyebrow>
          <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
            {works.length} {works.length === 1 ? 'piece' : 'pieces'}
          </span>
        </div>

        <div className="mt-12">
          {works.length === 0 ? (
            <EmptyState
              eyebrow="Coming soon"
              title="No published works yet"
              description="This creator is still preparing their first release for Artistrí."
            />
          ) : (
            <ul className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {works.map((item, i) => (
                <li key={item.work.id}>
                  <WorkCard item={item} revealDelay={(i % 3) as 0 | 1 | 2} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
