import Link from 'next/link';
import type { DiscoveryItem } from '@artistri/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';

interface WorkCardProps {
  item: DiscoveryItem;
  density?: 'editorial' | 'compact';
  /** Used for staggered reveal animations on listing pages. */
  revealDelay?: 0 | 1 | 2 | 3;
  className?: string;
}

const revealDelayClass: Record<NonNullable<WorkCardProps['revealDelay']>, string> = {
  0: '',
  1: 'animate-reveal-delay-1',
  2: 'animate-reveal-delay-2',
  3: 'animate-reveal-delay-3',
};

/**
 * The work card is *the* most-repeated visual unit on Artistrí. Treat it
 * like a small art object on a gallery wall, not a SaaS card:
 *   - Generous media area (4:5, the editorial poster ratio)
 *   - Quiet provenance row (medium · verified) sitting on top of the image
 *     in semi-transparent placards, not a noisy header
 *   - Title in bold sans, creator name in quiet medium-weight sans
 *   - On hover: the cover lifts almost imperceptibly, a hairline appears
 *     under the title, and the soft ambient shadow deepens
 */
export function WorkCard({
  item,
  density = 'editorial',
  revealDelay = 0,
  className,
}: WorkCardProps) {
  const { work, creator, cover_media } = item;
  const href = `/works/${creator.slug}/${work.slug}` as const;
  const isVerified = creator.verification_status !== 'unverified';

  return (
    <article
      className={cn(
        'group animate-reveal',
        revealDelayClass[revealDelay],
        className,
      )}
    >
      <Link href={href} className="block focus-visible:outline-none">
        {/* Media */}
        <div
          className={cn(
            'relative aspect-[4/5] w-full overflow-hidden rounded-lg',
            'bg-card border border-border',
            'shadow-ambient transition-all duration-500 ease-editorial',
            'group-hover:shadow-raised group-hover:border-border-strong',
            'group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background',
          )}
        >
          {cover_media?.public_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover_media.public_url}
              alt={cover_media.alt_text ?? work.title}
              className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 bg-bronze-glow flex items-center justify-center">
              <span className="font-medium text-xl text-foreground-soft/40">
                {work.title}
              </span>
            </div>
          )}

          {/* Subtle gradient at bottom for badge legibility on light covers. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-foreground/40 via-foreground/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />

          {/* Provenance placards (top-left + top-right) */}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <Badge variant="medium" className="bg-background/80 backdrop-blur-md">
              {formatMedium(work.medium)}
            </Badge>
          </div>
          <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
            {isVerified && (
              <Badge variant="verified" className="bg-background/80 backdrop-blur-md">
                Verified
              </Badge>
            )}
          </div>
        </div>

        {/* Caption */}
        <div className={cn('mt-5', density === 'compact' && 'mt-3')}>
          <h3
            className={cn(
              'font-semibold leading-[1.15] text-foreground text-balance',
              'tracking-display',
              density === 'editorial' ? 'text-2xl' : 'text-lg',
            )}
          >
            {work.title}
          </h3>
          {work.subtitle && density === 'editorial' && (
            <p className="mt-1.5 text-sm text-foreground-soft text-pretty line-clamp-2">
              {work.subtitle}
            </p>
          )}
          <p className="mt-2 font-medium text-sm text-muted-foreground">
            {creator.artist_name}
          </p>
        </div>
      </Link>
    </article>
  );
}

function formatMedium(medium: DiscoveryItem['work']['medium']): string {
  return medium.replace('_', ' ');
}
