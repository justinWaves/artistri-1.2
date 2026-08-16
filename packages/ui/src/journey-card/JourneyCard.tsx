import * as React from 'react';

import { Badge } from '../badge/Badge';
import { cn } from '../cn';
import { Surface } from '../surface/Surface';

/**
 * JourneyCard — entry point for a Work's Journey (the swipeable
 * narrative container). Story-first composition: a Sonic Violet
 * journey badge, a title, a short excerpt, and a meta line for
 * block count + last update.
 *
 * Like `<WorkCard>`, this is a render-only primitive — wrap in a
 * `<Link>` when the card should be interactive.
 */

export interface JourneyCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  /** Short pull-quote / excerpt from the Journey. */
  excerpt: string;
  /** Number of blocks in the Journey. */
  blockCount: number;
  /** Free-text update line ("Updated 3 days ago"). */
  updated?: string;
  /** Optional cover image (Journey hero block). */
  coverSrc?: string;
}

export const JourneyCard = React.forwardRef<HTMLDivElement, JourneyCardProps>(
  function JourneyCard(
    { title, excerpt, blockCount, updated, coverSrc, className, ...rest },
    ref,
  ) {
    return (
      <Surface
        ref={ref}
        variant="elevated"
        padding="none"
        className={cn(
          'group flex flex-col overflow-hidden',
          'transition-transform duration-500 hover:-translate-y-0.5',
          className,
        )}
        {...rest}
      >
        <div
          className={cn('relative aspect-video w-full overflow-hidden', !coverSrc && 'bg-canvas')}
          style={
            !coverSrc
              ? {
                  // Discovery-tinted atmospheric fallback (Sonic Violet).
                  backgroundImage:
                    'linear-gradient(135deg, hsl(var(--canvas)) 0%, hsl(var(--parchment)) 55%, hsl(var(--violet) / 0.22) 100%)',
                }
              : undefined
          }
        >
          {coverSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverSrc}
              alt=""
              aria-hidden
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute left-4 top-4">
            <Badge variant="journey">Journey · {blockCount}</Badge>
          </div>
        </div>

        <div className="flex flex-col gap-2 p-5">
          <h3 className="text-base font-medium leading-snug text-foreground">{title}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground line-clamp-3">
            {excerpt}
          </p>
          {updated && (
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground/70">
              {updated}
            </p>
          )}
        </div>
      </Surface>
    );
  },
);
