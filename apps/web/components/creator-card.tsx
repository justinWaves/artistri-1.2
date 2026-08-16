import Link from 'next/link';
import type { Creator } from '@artistri/types';
import { Badge } from '@/components/ui/badge';
import { Surface } from '@/components/ui/surface';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { cn } from '@/lib/cn';

interface CreatorCardProps {
  creator: Pick<
    Creator,
    'slug' | 'artist_name' | 'bio' | 'location' | 'verification_status'
  >;
  className?: string;
}

/**
 * Premium creator card — the bound-portfolio feel. The card itself is a
 * paper surface; a thin bronze hairline appears at the top on hover, and
 * the title slides forward subtly. Reads like a placard on a gallery wall.
 */
export function CreatorCard({ creator, className }: CreatorCardProps) {
  const href = `/creators/${creator.slug}` as const;
  const isVerified = creator.verification_status !== 'unverified';

  return (
    <Link
      href={href}
      className={cn(
        'group block focus-visible:outline-none',
        className,
      )}
    >
      <Surface
        variant="paper"
        padding="lg"
        className={cn(
          'relative overflow-hidden transition-all duration-500 ease-editorial',
          'group-hover:border-border-strong group-hover:shadow-raised',
          'group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background',
        )}
      >
        {/* Bronze hairline reveal on hover. */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-0 right-0 top-0 h-px scale-x-0 bg-gradient-to-r from-transparent via-bronze to-transparent transition-transform duration-700 ease-editorial group-hover:scale-x-100"
        />

        <div className="flex items-start justify-between gap-4">
          <SectionEyebrow>Creator</SectionEyebrow>
          {isVerified && <Badge variant="verified">Verified</Badge>}
        </div>

        <h3 className="mt-4 font-semibold text-2xl leading-[1.15] tracking-display text-foreground">
          {creator.artist_name}
        </h3>

        {creator.location && (
          <p className="mt-1 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {creator.location}
          </p>
        )}

        {creator.bio && (
          <p className="mt-4 text-sm leading-relaxed text-foreground-soft line-clamp-3 text-pretty">
            {creator.bio}
          </p>
        )}

        <span
          aria-hidden
          className="mt-6 inline-flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors duration-300 group-hover:text-foreground"
        >
          View profile
          <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </span>
      </Surface>
    </Link>
  );
}
