import type { Creator, MediaAsset, Work } from '@artistri/types';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';

interface WorkHeroProps {
  work: Pick<Work, 'title' | 'subtitle' | 'medium' | 'published_at'>;
  creator: Pick<Creator, 'slug' | 'artist_name' | 'verification_status'>;
  cover?: Pick<MediaAsset, 'public_url' | 'alt_text'> | null;
}

export function WorkHero({ work, creator, cover }: WorkHeroProps) {
  const publishedDate = work.published_at
    ? new Date(work.published_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
      })
    : null;

  return (
    <section className="container-page mt-12 grid gap-12 md:mt-16 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-16">
      <div className="order-2 max-w-prose md:order-1 animate-reveal">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="medium">{work.medium.replace('_', ' ')}</Badge>
          {creator.verification_status !== 'unverified' && (
            <Badge variant="verified">Verified author</Badge>
          )}
        </div>

        <h1 className="display-title mt-6 text-4xl md:text-6xl lg:text-7xl">
          {work.title}
        </h1>

        {work.subtitle && (
          <p className="mt-5 max-w-prose text-lg leading-relaxed text-foreground-soft text-pretty">
            {work.subtitle}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <SectionEyebrow>By</SectionEyebrow>
          <Link
            href={`/creators/${creator.slug}` as const}
            className="font-medium text-lg text-foreground underline-offset-[6px] decoration-border-strong/60 hover:underline hover:text-accent"
          >
            {creator.artist_name}
          </Link>
          {publishedDate && (
            <>
              <span aria-hidden className="h-px w-6 bg-border-strong/60" />
              <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
                {publishedDate}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="order-1 md:order-2 animate-reveal animate-reveal-delay-1">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg border border-border bg-card shadow-floating">
          {cover?.public_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover.public_url}
              alt={cover.alt_text ?? work.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-bronze-glow flex items-center justify-center">
              <span className="font-medium text-2xl text-foreground-soft/40">
                {work.title}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
