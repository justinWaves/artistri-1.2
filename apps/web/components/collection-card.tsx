import Link from 'next/link';
import type { Collection } from '@artistri/types';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { cn } from '@/lib/cn';

interface CollectionCardProps {
  collection: Pick<Collection, 'slug' | 'title' | 'description'>;
  itemCount?: number;
  /** "feature" gets a bigger media-poster treatment on landing surfaces. */
  variant?: 'default' | 'feature';
  className?: string;
}

/**
 * Editorial collection card — closer to a film poster or magazine cover
 * than a list item. The "feature" variant gets a smoky red bloom for
 * homepage / featured-collection slots; "default" is calmer for index pages.
 */
export function CollectionCard({
  collection,
  itemCount,
  variant = 'default',
  className,
}: CollectionCardProps) {
  const href = `/collections/${collection.slug}` as const;
  const isFeature = variant === 'feature';

  return (
    <Link
      href={href}
      className={cn(
        'group relative block overflow-hidden rounded-lg',
        'border border-border bg-card text-card-foreground',
        'transition-all duration-500 ease-editorial',
        'hover:border-border-strong hover:shadow-raised',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        isFeature ? 'p-10 md:p-14' : 'p-8 md:p-10',
        className,
      )}
    >
      {/* Atmospheric backdrop — red bloom on feature, soft aurora otherwise. */}
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-700 ease-editorial group-hover:opacity-100',
          isFeature ? 'bg-rose-smoke' : 'bg-aurora-soft',
        )}
      />

      <SectionEyebrow>
        {isFeature ? 'Featured collection' : 'Collection'}
      </SectionEyebrow>

      <h3
        className={cn(
          'mt-4 leading-[1.1] tracking-display text-foreground text-balance',
          isFeature
            ? 'font-bold text-4xl md:text-5xl'
            : 'font-semibold text-2xl md:text-3xl',
        )}
      >
        {collection.title}
      </h3>

      {collection.description && (
        <p
          className={cn(
            'leading-relaxed text-foreground-soft text-pretty',
            isFeature ? 'mt-6 max-w-prose text-lg' : 'mt-4 max-w-prose text-sm',
          )}
        >
          {collection.description}
        </p>
      )}

      <div className="mt-8 flex items-center justify-between font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
        {typeof itemCount === 'number' ? (
          <span>
            {itemCount} {itemCount === 1 ? 'work' : 'works'}
          </span>
        ) : (
          <span aria-hidden />
        )}
        <span className="inline-flex items-center gap-1.5 transition-colors duration-300 group-hover:text-foreground">
          Enter collection
          <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </span>
      </div>
    </Link>
  );
}
