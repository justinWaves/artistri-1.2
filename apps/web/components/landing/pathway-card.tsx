import Link from 'next/link';
import { cn } from '@/lib/cn';

/**
 * Canonical accent rail per pathway type.
 *
 *  ember  — Ember Coral, used for collector and creator entry points.
 *  violet — Sonic Violet, reserved for venue/discovery moments.
 *  mint   — Mint Signal, reserved for residencies/events affirmations.
 *
 * The rail is a 2px column on the leading edge — a single restrained
 * brand signal per card, not a full surface tint.
 */
export type PathwayAccent = 'ember' | 'violet' | 'mint';

export interface PathwayCardProps {
  href: string;
  /** Small mono-caps label sitting above the title. */
  eyebrow: string;
  /** The action / promise sentence. */
  title: string;
  /**
   * One-line editorial supporting copy under the title. Keeps the
   * trio reading like a magazine spread rather than a button group.
   * Optional so existing `sm` callsites can stay terse.
   */
  description?: string;
  /**
   * Subtle 2px leading-edge color rail. Use one of the canonical
   * accents from the design system. Falls back to the neutral border
   * if omitted.
   */
  accent?: PathwayAccent;
  /**
   * Visual density:
   *  - `lg` (default): the desktop brand-panel poster cards.
   *  - `sm`: the mobile auth-panel pathway cards — tighter padding,
   *    smaller type, but the same restful surface so the trio still
   *    reads as a deliberate set instead of plain stacked buttons.
   */
  size?: 'sm' | 'lg';
  className?: string;
}

const ACCENT_RAIL: Record<PathwayAccent, string> = {
  ember: 'before:bg-ember',
  violet: 'before:bg-violet',
  mint: 'before:bg-mint',
};

/**
 * Whole-row link card used on both panels of the auth gateway.
 *
 * Reads quietly at rest (warm paper surface, clay border) and
 * lifts gently on hover/focus. The chevron arrow drifts right to
 * confirm the affordance without being decorative noise.
 *
 * Surface is theme-aware:
 *   - Light: `bg-paper/50` over the canvas surface = a brighter,
 *     warmer paper-tinted card on cream — gallery wall, not gray
 *     glass. Border is `border-border-clay/60` for the canonical
 *     printed-paper hairline.
 *   - Dark: keeps the previous `bg-card/30 border-border` formula
 *     so the existing dark mode visual is preserved.
 *
 * When an `accent` is provided, the leading edge gets a 2px Ember /
 * Violet / Mint column — the only place these accents are allowed
 * on the gateway surface.
 */
export function PathwayCard({
  href,
  eyebrow,
  title,
  description,
  accent,
  size = 'lg',
  className,
}: PathwayCardProps) {
  const sm = size === 'sm';
  return (
    <Link
      href={href}
      className={cn(
        'group relative block overflow-hidden rounded-md border',
        // Theme-aware surface + border.
        'bg-paper/50 dark:bg-card/30',
        'border-border-clay/60 dark:border-border',
        sm ? 'px-4 py-3.5' : 'px-5 py-5',
        'transition-all duration-200 ease-editorial',
        // Theme-aware hover. Light gets the canonical premium
        // `shadow-soft` lift; dark keeps the lighter `shadow-ambient`
        // so the previous dark tone is preserved.
        'hover:bg-paper/75 dark:hover:bg-card/70',
        'hover:border-border-clay dark:hover:border-border-strong',
        'hover:shadow-soft dark:hover:shadow-ambient',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        accent &&
          cn(
            'before:absolute before:inset-y-0 before:left-0 before:w-[2px] before:opacity-80 before:transition-opacity before:duration-200 before:ease-editorial group-hover:before:opacity-100',
            ACCENT_RAIL[accent],
          ),
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground sm:text-[0.6875rem]">
            {eyebrow}
          </p>
          <p
            className={cn(
              'mt-1.5 font-medium text-foreground',
              sm ? 'text-[0.9375rem]' : 'text-base',
            )}
          >
            {title}
          </p>
          {description ? (
            <p
              className={cn(
                'mt-1 text-foreground-soft',
                sm ? 'text-[0.8125rem]' : 'text-[0.875rem] leading-relaxed',
              )}
            >
              {description}
            </p>
          ) : null}
        </div>
        <span
          aria-hidden
          className="shrink-0 text-muted-foreground transition-transform duration-200 ease-editorial group-hover:translate-x-1 group-hover:text-foreground"
        >
          →
        </span>
      </div>
    </Link>
  );
}
