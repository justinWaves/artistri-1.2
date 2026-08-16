import Image from 'next/image';
import { cn } from '@/lib/cn';

interface MakerSceneProps {
  className?: string;
  /**
   * Optional editorial overlay positioned absolutely inside the
   * figure (e.g. `<ProvenanceBadge />` on the root gateway). The
   * caller controls placement via the overlay's own classes.
   */
  overlay?: React.ReactNode;
}

/**
 * Editorial cultural image object — pitch-deck cover treatment.
 *
 * A bounded photograph the panel can wrap any editorial overlay
 * around. The component itself owns:
 *
 *   - landscape `aspect-[5/4]` crop, `object-cover`
 *   - hairline Border Clay frame + canonical card radius
 *   - soft bottom scrim so caller-provided overlays never sit on
 *     a noisy mid-image area
 *   - parent `flex-1` is honoured so the figure grows to fill
 *     the panel on tall viewports
 *
 * It does **not** own the caption — the caller supplies an
 * `overlay` (typically `<ProvenanceBadge />`) so the photograph
 * stays a pure image object.
 */
export function MakerScene({ className, overlay }: MakerSceneProps) {
  return (
    <figure
      className={cn(
        'relative isolate overflow-hidden rounded-card border border-border-clay/50',
        'bg-canvas/30',
        // Layered drop shadow — gives the image card more
        // presence on the new warm gallery-paper light mode so
        // it anchors the right side the way it already does in
        // dark mode. Inner shadow is the canonical `shadow-soft`
        // floor; the outer shadow is a deeper, narrower halo
        // that grounds the card. Dark mode keeps its existing
        // weight — the `--night-surface` ambient backdrop
        // already carries enough depth on its own.
        'shadow-[0_2px_8px_-2px_rgba(10,9,13,0.06),0_28px_56px_-28px_rgba(10,9,13,0.22)]',
        'dark:shadow-soft',
        className,
      )}
    >
      <div className="relative aspect-[16/10] w-full">
        <Image
          src="/images/artistri-maker-scene.png"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 36rem, 100vw"
          className="object-cover object-[center_32%]"
        />

        {/*
          Soft bottom scrim — pulls any overlay caption off the
          photograph without a hard band. Uses `--night-surface`
          (theme-stable dark) so the gradient stays a quiet ink
          haze in both themes, never inverting to cream. Slightly
          stronger in light mode (was 60% top) so the new copy on
          the provenance badge keeps its readability against the
          warmer paper page background.
        */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night-surface/65 via-night-surface/22 to-transparent"
        />
      </div>

      {overlay}
    </figure>
  );
}
