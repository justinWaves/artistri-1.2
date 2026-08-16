import * as React from 'react';

import { cn } from '../cn';

/**
 * Canonical Artistrí wordmark renderer.
 *
 * **The wordmark is a brand asset, never typed text.** This
 * primitive accepts a URL to the canonical wordmark SVG. The
 * default is `/brand/artistri-wordmark-blk.svg` — its solid
 * black fill is irrelevant because we render it via a CSS
 * `mask` (which uses alpha only); the active theme provides the
 * ink. Both `apps/web` and `apps/storybook` ship the asset at
 * `/brand/...`.
 *
 * # Tones
 *
 *   - `default`   Solid foreground color (`--foreground`).
 *   - `inverse`   Solid background color (the OTHER theme's
 *                 foreground) — for inverted surfaces.
 *   - `gradient`  Bold animated brand gradient. Reserved for
 *                 hero / gateway surfaces. Honors
 *                 `prefers-reduced-motion` (drops to a static
 *                 multi-color gradient, never to flat foreground).
 *
 * # Sizes
 *
 *   - `sm`   `h-6` — compact navigation
 *   - `md`   `h-7 md:h-8` — standard nav / footer
 *   - `lg`   `h-9 md:h-10` — secondary heros
 *   - `hero` Gateway treatment — large on mobile, h-28 on desktop.
 *
 * # CSS
 *
 * The classes used (`.logo-mark`, `.logo-inverse`, `.logo-shimmer`,
 * `.logo-shimmer-still`) live in `apps/web/styles/globals.css` and
 * are mirrored in `apps/storybook/styles/storybook.css` so both
 * contexts render identically.
 */

export type WordmarkTone = 'default' | 'inverse' | 'gradient';
export type WordmarkSize = 'sm' | 'md' | 'lg' | 'hero';

export interface WordmarkProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** URL of the wordmark SVG (relative to the app's public root). */
  src?: string;
  /** Visual treatment. Defaults to `default`. */
  tone?: WordmarkTone;
  /** Canonical sizing preset. Override via `className` if needed. */
  size?: WordmarkSize;
  /**
   * For `tone="gradient"` only — toggles the slow drift animation.
   * Default `true`. Honors `prefers-reduced-motion` regardless.
   */
  animated?: boolean;
  /** Accessible label. Use `''` to mark as decorative. */
  alt?: string;
  /**
   * @deprecated Use `tone`. `mode="static"` ≡ `tone="default"`,
   * `mode="shimmer"` ≡ `tone="gradient"`.
   */
  mode?: 'static' | 'shimmer';
}

const WORDMARK_RATIO = '890 / 287';
const DEFAULT_SRC = '/brand/artistri-wordmark-blk.svg';

const SIZE_CLASSES: Record<WordmarkSize, string> = {
  sm: 'h-6',
  md: 'h-7 md:h-8',
  lg: 'h-9 md:h-10',
  hero: 'h-auto w-[clamp(17rem,72vw,20rem)] sm:h-20 sm:w-auto md:h-20 lg:h-28',
};

export function Wordmark({
  className,
  src = DEFAULT_SRC,
  tone,
  mode,
  size = 'md',
  animated = true,
  alt = 'Artistrí',
  style,
  ...rest
}: WordmarkProps) {
  // Backward-compat: `mode` used to be the only way to pick treatment.
  const resolvedTone: WordmarkTone =
    tone ?? (mode === 'shimmer' ? 'gradient' : 'default');

  const toneClass =
    resolvedTone === 'gradient'
      ? 'logo-shimmer'
      : resolvedTone === 'inverse'
        ? 'logo-inverse'
        : 'logo-mark';

  return (
    <span
      role="img"
      aria-label={alt || undefined}
      aria-hidden={alt === '' ? 'true' : undefined}
      className={cn(
        toneClass,
        resolvedTone === 'gradient' && !animated && 'logo-shimmer-still',
        'shrink-0 align-middle',
        SIZE_CLASSES[size],
        className,
      )}
      style={{
        aspectRatio: WORDMARK_RATIO,
        // `--wordmark-src` is consumed by the global CSS rules so a
        // non-default mark URL still routes through the canonical
        // mask treatment without re-defining the rule per app.
        ['--wordmark-src' as string]: `url('${src}')`,
        WebkitMaskImage: `url('${src}')`,
        maskImage: `url('${src}')`,
        ...style,
      }}
      {...rest}
    />
  );
}
