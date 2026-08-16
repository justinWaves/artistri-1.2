import { cn } from '@/lib/cn';

/**
 * Artistrí brand assets.
 *
 * The public brand spelling is "Artistrí" with the accent.
 * Technical filenames remain ASCII-safe (artistri, @artistri/*).
 *
 * # Rendering strategy
 *
 * The wordmark is a single monochrome SVG drawn with `fill: currentColor`.
 * We render it via a CSS mask so the fill is fully theme-aware:
 *
 *   - `tone="default"`  Solid foreground color (`--foreground`).
 *   - `tone="inverse"`  Solid background color (the OTHER theme's
 *                       foreground) — for use on inverted surfaces.
 *   - `tone="gradient"` Bold animated brand gradient (canonical
 *                       hero treatment — root gateway, signup
 *                       hero). See `.logo-shimmer` in
 *                       `apps/web/styles/globals.css` for the
 *                       gradient definition.
 *
 * The icon variant still renders as an `<img>` because the icon has
 * two distinct light/dark assets (rendered glyph, not just a recolor).
 *
 * # Variants (asset choice)
 *
 *   - "navbar"   compact wordmark (220×56), header-tuned
 *   - "wordmark" same source, larger default size (footer / hero)
 *   - "icon"     square icon mark (1:1), compact / mobile / app
 *
 * # Sizing
 *
 * Either pass `size="sm"|"md"|"lg"|"hero"` for a canonical preset,
 * or pass a custom height utility class (e.g. `h-7 md:h-8`) via
 * `className`. Any explicit `className` height wins over the size
 * preset (Tailwind merge order). Avoid fixed widths — the container
 * preserves the SVG aspect ratio.
 */

type BrandVariant = 'navbar' | 'wordmark' | 'icon';
type LogoTone = 'default' | 'inverse' | 'gradient';
type LogoSize = 'sm' | 'md' | 'lg' | 'hero';

interface BrandLogoProps {
  variant?: BrandVariant;
  /**
   * Visual treatment. Defaults to `default` (solid foreground).
   * Use `gradient` only on hero / gateway surfaces — never globally.
   */
  tone?: LogoTone;
  /**
   * Canonical sizing preset. Omit (or override) by passing a height
   * utility class through `className`.
   */
  size?: LogoSize;
  /**
   * For `tone="gradient"` only — toggles the slow drift animation.
   * Defaults to `true`. Honors `prefers-reduced-motion` regardless
   * (the static gradient remains visible when motion is reduced).
   */
  animated?: boolean;
  className?: string;
  /**
   * Visually-hidden accessible label. Pass `''` if the surrounding
   * link/heading already names the brand (decorative use).
   */
  alt?: string;
  /** Hint to the browser to fetch eagerly (above-the-fold logos). */
  priority?: boolean;
  /**
   * @deprecated Use `tone="gradient"`. Equivalent to passing
   * `tone="gradient" animated={true}`.
   */
  shimmer?: boolean;
}

const WORDMARK_RATIO = '890 / 287';
const ICON_ASSET = '/brand/artistri-logo.png';

const SIZE_CLASSES: Record<LogoSize, string> = {
  sm: 'h-6',
  md: 'h-7 md:h-8',
  lg: 'h-9 md:h-10',
  // Hero is the gateway-page treatment: very large on mobile (where
  // the wordmark IS the hero), settling at h-28 on desktop.
  hero: 'h-auto w-[clamp(17rem,72vw,20rem)] sm:h-20 sm:w-auto md:h-20 lg:h-28',
};

const DEFAULT_SIZE_BY_VARIANT: Record<BrandVariant, LogoSize> = {
  navbar: 'md',
  wordmark: 'lg',
  icon: 'sm',
};

export function BrandLogo({
  variant = 'navbar',
  tone,
  size,
  animated = true,
  className,
  alt = 'Artistrí',
  priority = false,
  shimmer = false,
}: BrandLogoProps) {
  // Backward-compat: `shimmer` used to be the only way to get the
  // gradient treatment. New code should prefer `tone="gradient"`.
  const resolvedTone: LogoTone = tone ?? (shimmer ? 'gradient' : 'default');

  if (variant === 'icon') {
    const loading = priority ? 'eager' : 'lazy';
    const decoding = priority ? 'sync' : 'async';
    const fetchPriority = priority ? 'high' : 'auto';

    return (
      <span
        className={cn(
          'inline-flex aspect-square shrink-0 items-center align-middle',
          'h-8 w-8',
          className,
        )}
      >
        {/*
         * Single asset: the new icon (`artistri-logo.png`) bakes its
         * own dark cosmic background into the artwork, so there is no
         * separate light/dark file pair the way the legacy icon
         * required. Renders the same in either theme.
         *
         * TODO(brand): the source PNG is 1024×1024 / ~900 KB. Acceptable
         * for the in-page icon (browser-cached after first load) but
         * we should add a `next/image` migration or sharp-generated
         * size variants once the brand pipeline lands.
         *
         * Intentional <img> usage: avoids the remote-pattern
         * configuration `next/image` would require, and keeps the
         * component pure. Mirrors `apps/web/components/process-clip.tsx`.
         */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ICON_ASSET}
          alt={alt}
          className="block h-full w-full select-none rounded-md"
          draggable={false}
          loading={loading}
          decoding={decoding}
          fetchPriority={fetchPriority}
        />
      </span>
    );
  }

  // navbar / wordmark — both render the same monochrome SVG via mask.
  const sizeClass = SIZE_CLASSES[size ?? DEFAULT_SIZE_BY_VARIANT[variant]];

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
        // Honor `animated={false}` even on systems without
        // prefers-reduced-motion: callers can opt-in to the static
        // gradient (e.g. for a pause-on-modal-open scenario). We
        // suppress only the keyframe; the static palette stays.
        resolvedTone === 'gradient' && !animated && 'logo-shimmer-still',
        'shrink-0 align-middle',
        sizeClass,
        className,
      )}
      style={{ aspectRatio: WORDMARK_RATIO }}
    />
  );
}
