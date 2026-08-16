import { cva, type VariantProps } from 'class-variance-authority';
import {
  Box,
  Brush,
  Calendar,
  Film,
  Music,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import * as React from 'react';

import {
  CONTENT_VERTICALS,
  getContentVertical,
  type ContentVertical,
  type ContentVerticalColorToken,
} from '@artistri/product-types';

import { cn } from '../cn';

/**
 * Canonical Artistrí content-vertical tag.
 *
 * The pitch-deck-cover row of category pills (Music, Visual Art,
 * Physical Art, Food, Events) lives here. Treat these as **product
 * taxonomy**, not decorative chips: the color a vertical wears is
 * defined by `CONTENT_VERTICALS` in `@artistri/product-types` and
 * must not be overridden ad-hoc.
 *
 * Sonic Violet is intentionally allowed inside this component as
 * the Visual Art accent. That's the one place violet remains a
 * dominant color in the system; everywhere else it stays a
 * tertiary accent.
 *
 * # Variants
 *
 *   solid    — pitch-deck cover treatment. Filled pill, brand color.
 *   outline  — hairline ring, color text. For dense product UI.
 *   soft     — color-tinted background, color text, faint ring.
 *
 * # Sizes
 *
 *   sm · md · lg — uniform leading + tracking, mono uppercase label.
 */

/* ---------- size ---------- */

const tagBase = cva(
  [
    'inline-flex items-center justify-center rounded-pill border',
    'font-mono uppercase tracking-[0.18em] transition-colors duration-300',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  ].join(' '),
  {
    variants: {
      size: {
        sm: 'h-6 px-2.5 text-[0.625rem]',
        md: 'h-7 px-3 text-[0.6875rem]',
        lg: 'h-9 px-3.5 text-[0.75rem]',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/* ---------- color × variant lookup ----------
 *
 * Tailwind needs to see every class string statically, so each
 * (colorToken, variant) cell is a literal. Don't refactor this
 * into template strings; `bg-${color}` will be purged in prod.
 *
 * # Theme-stable contrast
 *
 * Some Artistrí role tokens flip across themes (`--ink` is dark
 * in light mode, **light** in dark mode — it doubles as the
 * foreground color). That makes `text-ink` unreliable for "always
 * dark text". The lookup below sticks to **theme-stable** values:
 *
 *   - `text-paper`         — always cream (legible on coral / violet / rose)
 *   - `text-night-surface` — always near-ink (legible on cream / mint)
 *   - `bg-paper`           — always cream (light pill on dark mode)
 *   - `bg-mint` / `bg-ember` / `bg-violet` / `bg-brand-rose` —
 *      brand accents that render readably in both themes
 *
 * The result: each tag has the same contrast ratio whether it's
 * rendered on Paper Warm or on Ink Black. No `dark:` flips.
 */

type Variant = 'solid' | 'outline' | 'soft';

const colorClasses: Record<ContentVerticalColorToken, Record<Variant, string>> = {
  /* Music — Ember Coral · cream text */
  ember: {
    solid: 'bg-ember text-paper border-ember',
    outline: 'bg-transparent text-ember border-ember/70',
    soft: 'bg-ember/14 text-ember border-ember/30',
  },
  /* Visual Art — Sonic Violet · cream text (the one place violet
     remains a dominant color) */
  violet: {
    solid: 'bg-violet text-paper border-violet',
    outline: 'bg-transparent text-violet border-violet/70',
    soft: 'bg-violet/14 text-violet border-violet/30',
  },
  /* Physical Art — Cream / Paper Warm pill, always Ink text. The
     cream surface reads legibly on both Paper Warm and Ink Black
     pages; using `night-surface` (theme-stable) for the text
     dodges the `--ink` flip that would otherwise push the label
     to cream-on-cream in dark mode. */
  ink: {
    solid: 'bg-paper text-night-surface border-border-clay',
    outline: 'bg-transparent text-foreground border-border-clay',
    soft: 'bg-paper/60 text-foreground border-border-clay/60',
  },
  /* Food — Mint Signal · always Ink text */
  mint: {
    solid: 'bg-mint text-night-surface border-mint',
    outline: 'bg-transparent text-foreground border-mint/60',
    soft: 'bg-mint/16 text-foreground border-mint/30',
  },
  /* Film — Bronze, warm deep orange. Sits beside Music (Ember
     Coral) as the second warm-anchor color in the filter row; the
     cream label keeps contrast in both themes. */
  bronze: {
    solid: 'bg-bronze text-paper border-bronze',
    outline: 'bg-transparent text-bronze border-bronze/60',
    soft: 'bg-bronze/14 text-bronze border-bronze/30',
  },
  /* Events — Brand Rose · cream text. A distinct sibling to Music
     (Ember Coral), warm but unmistakable. Solid in both themes so
     the cream label always carries enough contrast. */
  emberSoft: {
    solid: 'bg-brand-rose text-paper border-brand-rose',
    outline: 'bg-transparent text-brand-rose border-brand-rose/60',
    soft: 'bg-brand-rose/14 text-brand-rose border-brand-rose/30',
  },
};

/* ---------- component ---------- */

type Size = NonNullable<VariantProps<typeof tagBase>['size']>;

export interface ContentVerticalTagProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Which launch vertical this tag represents. */
  vertical: ContentVertical;
  /**
   * Visual treatment.
   *  - `solid` (default): pitch-deck cover pill
   *  - `outline`: hairline ring + color text
   *  - `soft`: color-tinted background + color text
   */
  variant?: Variant;
  size?: Size;
  /** Overrides the canonical label from `CONTENT_VERTICALS`. */
  label?: string;
}

export function ContentVerticalTag({
  vertical,
  variant = 'solid',
  size,
  label,
  className,
  ...rest
}: ContentVerticalTagProps) {
  const meta = getContentVertical(vertical);
  const colors = colorClasses[meta.colorToken][variant];
  const display = label ?? meta.label;

  return (
    <span
      data-vertical={meta.id}
      data-color-token={meta.colorToken}
      className={cn(tagBase({ size }), colors, className)}
      {...rest}
    >
      {display.toUpperCase()}
    </span>
  );
}

/* ---------- convenience: render the full launch row ---------- */

export interface ContentVerticalTagRowProps
  extends Omit<React.HTMLAttributes<HTMLUListElement>, 'children'> {
  variant?: Variant;
  size?: Size;
  /** Override which verticals appear, in order. Defaults to all 5. */
  verticals?: readonly ContentVertical[];
  /** Optional aria-label for the underlying `<ul>`. */
  ariaLabel?: string;
}

const DEFAULT_ORDER: readonly ContentVertical[] = CONTENT_VERTICALS.map(
  (v) => v.id,
);

export function ContentVerticalTagRow({
  variant = 'solid',
  size = 'md',
  verticals = DEFAULT_ORDER,
  ariaLabel = 'Cultural surface area',
  className,
  ...rest
}: ContentVerticalTagRowProps) {
  return (
    <ul
      aria-label={ariaLabel}
      // `w-full` is required: inside a `flex-col items-center` parent the
      // `<ul>` has no implicit width, so without it the row never wraps —
      // tags overflow the viewport instead of flowing onto a second line.
      className={cn('flex w-full flex-wrap gap-1.5 sm:gap-2', className)}
      {...rest}
    >
      {verticals.map((id) => (
        <li key={id}>
          <ContentVerticalTag vertical={id} variant={variant} size={size} />
        </li>
      ))}
    </ul>
  );
}

/* ---------- circular icon ----------
 *
 * The Channel surfaces a small "collectible token" icon next to
 * cards and filter chips. The icon uses the same vertical color
 * tokens as the pill but reduced to a circular, label-free badge.
 *
 * Icons are intentionally lucide-react glyphs at low stroke width
 * — they read as editorial marks, not Material-design app icons.
 */

const VERTICAL_ICON: Record<ContentVertical, LucideIcon> = {
  music: Music,
  visual_art: Brush,
  physical_art: Box,
  food: UtensilsCrossed,
  film: Film,
  events: Calendar,
};

const iconBase = cva(
  [
    'inline-flex shrink-0 items-center justify-center rounded-full border',
    'transition-colors duration-300',
  ].join(' '),
  {
    variants: {
      size: {
        xs: 'h-5 w-5',
        sm: 'h-6 w-6',
        md: 'h-7 w-7',
        lg: 'h-9 w-9',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type IconSize = NonNullable<VariantProps<typeof iconBase>['size']>;

const ICON_PIXELS: Record<IconSize, number> = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
};

export interface ContentVerticalIconProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  vertical: ContentVertical;
  variant?: Variant;
  size?: IconSize;
  /** Optional accessible label. Defaults to the vertical label. */
  ariaLabel?: string;
}

/**
 * Small circular icon for a content vertical — the "collectible
 * token" companion to `<ContentVerticalTag>`.
 *
 * Use this when the surface needs a vertical mark without the full
 * tag pill (e.g. on top of a gallery card thumbnail, inside a
 * filter chip, or beside a creator avatar in the Work Viewer).
 */
export function ContentVerticalIcon({
  vertical,
  variant = 'solid',
  size = 'md',
  ariaLabel,
  className,
  ...rest
}: ContentVerticalIconProps) {
  const meta = getContentVertical(vertical);
  const colors = colorClasses[meta.colorToken][variant];
  const Icon = VERTICAL_ICON[vertical];
  const label = ariaLabel ?? meta.label;
  const px = ICON_PIXELS[size];

  return (
    <span
      role="img"
      aria-label={label}
      data-vertical={meta.id}
      data-color-token={meta.colorToken}
      className={cn(iconBase({ size }), colors, className)}
      {...rest}
    >
      <Icon size={px} strokeWidth={1.5} aria-hidden="true" />
    </span>
  );
}
