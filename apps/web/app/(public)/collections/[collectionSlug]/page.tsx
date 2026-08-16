import { notFound } from 'next/navigation';
import { collectionQueries } from '@artistri/db';
import { EmptyState } from '@/components/empty-state';
import { WorkCard } from '@/components/work-card';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { getSupabaseServer } from '@/lib/supabase/server';

interface PageProps {
  params: Promise<{ collectionSlug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps) {
  const { collectionSlug } = await params;
  const supabase = await getSupabaseServer();
  const data = await collectionQueries.getCollectionWithItems(supabase, collectionSlug);
  if (!data) return { title: 'Collection' };
  return { title: data.collection.title };
}

export default async function CollectionPage({ params }: PageProps) {
  const { collectionSlug } = await params;
  const supabase = await getSupabaseServer();
  const data = await collectionQueries.getCollectionWithItems(supabase, collectionSlug);
  if (!data) notFound();

  const { collection, items } = data;

  return (
    <div className="relative">
      {/* Atmospheric backdrop unique to collection pages — gives each collection a sense of room. */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[60vh] bg-aurora-soft" />

      <div className="container-page py-20 md:py-24">
        <header className="max-w-3xl animate-reveal">
          <SectionEyebrow>Collection</SectionEyebrow>
          <h1 className="display-title mt-5 text-4xl md:text-7xl">
            {collection.title}
          </h1>
          {collection.description && (
            <p className="mt-8 max-w-prose text-lg leading-relaxed text-foreground-soft text-pretty md:text-xl">
              {collection.description}
            </p>
          )}
          <div className="mt-8 flex items-center gap-4">
            <span aria-hidden className="h-px w-12 bg-border-strong" />
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
              {items.length} {items.length === 1 ? 'work' : 'works'}
            </span>
          </div>
        </header>

        <section className="mt-20 md:mt-24">
          {items.length === 0 ? (
            <EmptyState
              eyebrow="In progress"
              title="This collection is empty"
              description="The curator is still selecting pieces for this collection."
            />
          ) : (
            <ul className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, i) => (
                <li key={item.work.id}>
                  <WorkCard item={item} revealDelay={(i % 3) as 0 | 1 | 2} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
