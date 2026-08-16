import * as React from 'react';

import { Badge } from '../badge/Badge';
import { cn } from '../cn';
import { Surface } from '../surface/Surface';
import type { WorkMedium } from '@artistri/product-types';

/**
 * Canonical card for a Work. Visually premium, deliberately data-light:
 *
 *   - cover image (or atmospheric fallback)
 *   - eyebrow medium chip
 *   - work title
 *   - creator name
 *   - optional year / format meta line
 *
 * The component is rendering-only — pass already-resolved strings.
 * Caller wraps in a `<Link>` if the card should be interactive.
 */

export interface WorkCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  creatorName: string;
  medium: WorkMedium;
  /** Optional year / format / edition line below the creator name. */
  meta?: string;
  /** URL to the cover image. Optional — falls back to atmospheric tile. */
  coverSrc?: string;
  /** Alt text for the cover image. */
  coverAlt?: string;
}

const MEDIUM_LABEL: Record<WorkMedium, string> = {
  music_track: 'Track',
  music_album: 'Album',
  video: 'Video',
  film: 'Film',
  image: 'Image',
  print: 'Print',
  book: 'Book',
  culinary: 'Culinary',
  object: 'Object',
  other: 'Work',
};

export const WorkCard = React.forwardRef<HTMLDivElement, WorkCardProps>(
  function WorkCard(
    { title, creatorName, medium, meta, coverSrc, coverAlt, className, ...rest },
    ref,
  ) {
    return (
      <Surface
        ref={ref}
        variant="elevated"
        padding="none"
        className={cn(
          'group flex flex-col overflow-hidden',
          'transition-transform duration-500',
          'hover:-translate-y-0.5',
          className,
        )}
        {...rest}
      >
        <div
          className={cn(
            'relative aspect-[4/5] w-full overflow-hidden',
            // Atmospheric fallback used when no coverSrc is provided —
            // a quiet plum/ember bloom in the brand palette.
            !coverSrc && 'bg-canvas',
          )}
          style={
            !coverSrc
              ? {
                  backgroundImage:
                    'linear-gradient(135deg, hsl(var(--canvas)) 0%, hsl(var(--parchment)) 60%, hsl(var(--ember) / 0.20) 100%)',
                }
              : undefined
          }
        >
          {coverSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverSrc}
              alt={coverAlt ?? ''}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
        </div>

        <div className="flex flex-col gap-2 p-5">
          <Badge variant="medium" className="self-start">
            {MEDIUM_LABEL[medium]}
          </Badge>
          <h3 className="text-base font-medium leading-snug text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground">{creatorName}</p>
          {meta && (
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground/80">
              {meta}
            </p>
          )}
        </div>
      </Surface>
    );
  },
);
