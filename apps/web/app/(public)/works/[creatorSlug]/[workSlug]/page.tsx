import { notFound } from 'next/navigation';
import { workQueries } from '@artistri/db';
import { AudioPreviewPlayer } from '@/components/audio-preview-player';
import { ProcessClip } from '@/components/process-clip';
import { PurchasePanel } from '@/components/purchase-panel';
import { StoryBlock } from '@/components/story-block';
import { WorkHero } from '@/components/work-hero';
import { Surface } from '@/components/ui/surface';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { getSupabaseServer } from '@/lib/supabase/server';

interface PageProps {
  params: Promise<{ creatorSlug: string; workSlug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps) {
  const { creatorSlug, workSlug } = await params;
  const supabase = await getSupabaseServer();
  const data = await workQueries.getWorkDetail(supabase, {
    creator_slug: creatorSlug,
    work_slug: workSlug,
  });
  if (!data) return { title: prettifySlug(workSlug) };
  return { title: data.work.title, description: data.work.subtitle ?? undefined };
}

export default async function WorkPage({ params }: PageProps) {
  const { creatorSlug, workSlug } = await params;
  const supabase = await getSupabaseServer();
  const data = await workQueries.getWorkDetail(supabase, {
    creator_slug: creatorSlug,
    work_slug: workSlug,
  });
  if (!data) notFound();

  const { work, creator, edition } = data;

  return (
    <>
      <WorkHero work={work} creator={creator} cover={null} />

      <div className="container-page mt-20 grid gap-16 md:mt-24 md:grid-cols-[1fr_360px] md:gap-20">
        <article>
          {work.medium === 'music' && (
            <AudioPreviewPlayer title={work.title} src={undefined} className="mb-12" />
          )}

          {work.story && <StoryBlock body={work.story} className="!px-0 !mx-0 max-w-prose" />}

          {work.process_notes && (
            <section className="mt-10 max-w-prose">
              <SectionEyebrow>Process</SectionEyebrow>
              <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-foreground-soft">
                {work.process_notes}
              </p>
            </section>
          )}

          <ProcessClip
            caption="Process clip placeholder · Cloudflare Stream wired in Phase 2."
            className="mt-14"
          />

          {work.ai_assistance_disclosure && (
            <Surface
              as="section"
              variant="quiet"
              padding="md"
              className="mt-14 max-w-prose"
            >
              <SectionEyebrow>AI assistance disclosure</SectionEyebrow>
              <p className="mt-3 leading-relaxed text-foreground-soft">
                {work.ai_assistance_disclosure}
              </p>
            </Surface>
          )}
        </article>

        {edition && <PurchasePanel edition={edition} />}
      </div>
    </>
  );
}

function prettifySlug(slug: string): string {
  return slug
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ');
}
