import Image from 'next/image';
import { cn } from '@/lib/cn';

interface ProvenanceBadgeProps {
  className?: string;
}

/**
 * Provenance mark — hero image overlay on the brand panel.
 *
 * Anchored at the bottom of the maker-scene image, the badge
 * authenticates the photograph as a piece of editorial brand
 * material rather than explaining the product. Think wax seal,
 * museum object label, "Original Master Recording" stamp on a
 * vinyl jacket — a credentialing mark, not an info panel.
 *
 *      ┌────────┐
 *      │        │   ┌──────────────────────────────────┐
 *      │  ICON  │───│ ONE WORK PAGE                    │
 *      │        │   │ The work, maker, story, process. │
 *      └────────┘   └──────────────────────────────────┘
 *      ↑            ↑
 *      sits on      pill wraps tightly around the
 *      top of       text only — liquid glass over
 *      the pill     the photograph beneath
 *
 * # Composition rationale (2026-05-15 — fifth pass)
 *
 *   1. **Smaller + more refined.** Icon scaled from 80 → 68 px
 *      (another ~15% reduction). 80 px still dominated the photo
 *      at smaller desktop viewports; 68 px reads as a quiet
 *      annotation rather than a feature panel. Pill padding, text
 *      sizes, and overlap values all scaled proportionally.
 *
 *   2. **Copy refresh.** Eyebrow shifted from `HUMAN-MADE` to
 *      `ONE WORK PAGE` so the overlay names the product surface
 *      directly. Headline is now "The work, maker, story, and
 *      process." — the four-part structure from the product
 *      thesis (`docs/PRODUCT.md`). Drops the third "human-made"
 *      repetition on the same screen.
 *
 *   3. **Liquid glass — same recipe, tuned contrast.** Following
 *      the toast pattern (`apps/web/components/ui/toaster.tsx`):
 *        - High-opacity surface as a fallback (98 % light /
 *          93 % dark) — the badge stays readable if `backdrop-
 *          filter` isn't supported. The light-mode fallback was
 *          lifted from 95 → 98 % so the pill doesn't disappear
 *          against the warmer "gallery paper" page background.
 *        - `supports-[backdrop-filter]:` lowers the opacity to
 *          60 % light / 48 % dark when blur actually works,
 *          letting the photograph bleed through as warm tone.
 *        - `backdrop-blur-2xl backdrop-saturate-150` carries the
 *          characteristic iOS / macOS Sequoia liquid-glass feel.
 *        - Layered shadow: 1 px paper inset highlight (lit-glass
 *          edge) + soft outer drop. Strengthened slightly in
 *          light mode so the pill sits forward on the new
 *          warmer page.
 *
 *   4. **Theme-adaptive surface.** Light mode = warm paper,
 *      dark mode = `--night-surface` (theme-stable warm dark).
 *      We deliberately do NOT use `--ink` here — `--ink` is
 *      adaptive and FLIPS TO CREAM in dark mode, which broke
 *      the previous iteration.
 *
 *   5. **No animation.** A provenance mark sits still. Motion
 *      lives on `<GatewayCtaCard>` where it earns the eye.
 *
 * # Accessibility
 *
 * `role="img"` + `aria-label` is the HIG convention for
 * decorative graphics that carry semantic meaning — screen
 * readers announce "Original work with context attached" as
 * one phrase rather than enumerating the icon and each text line.
 */
export function ProvenanceBadge({ className }: ProvenanceBadgeProps) {
  return (
    <aside
      role="img"
      aria-label="One work page — the work, maker, story, and process."
      className={cn(
        'pointer-events-none relative isolate inline-flex items-center',
        className,
      )}
    >
      {/*
        App icon — the seal. 68 px (h-[4.25rem]) so the badge reads
        as a quiet annotation. `-mr-5` (-20 px) sets the overlap;
        the pill's `pl-10` absorbs the icon footprint plus breathing
        space to the text.
      */}
      <div
        className={cn(
          'relative z-10 h-[4.25rem] w-[4.25rem] shrink-0 -mr-5',
          'drop-shadow-[0_4px_10px_rgba(10,9,13,0.40)]',
          'dark:drop-shadow-[0_4px_10px_rgba(10,9,13,0.60)]',
        )}
      >
        <Image
          src="/brand/artistri-app-icon.png"
          alt=""
          fill
          sizes="68px"
          priority
          className="rounded-[1rem] object-cover"
        />
      </div>

      {/*
        Pill — liquid-glass surface, proportional to the smaller icon.
        Border alpha softened to /14 (was /18) so the pill feels
        like it belongs to the photograph rather than floating on it.
      */}
      <div
        className={cn(
          'relative flex items-center overflow-hidden rounded-full',
          'pl-10 pr-4 py-1',
          'border border-[hsl(var(--ink)/0.14)] dark:border-[hsl(var(--paper)/0.14)]',
          // Liquid glass — softer opacity range than before so the
          // pill reads as a quiet annotation, not a panel.
          'bg-paper/95 dark:bg-[hsl(var(--night-surface)/0.88)]',
          'supports-[backdrop-filter]:bg-paper/55',
          'dark:supports-[backdrop-filter]:bg-[hsl(var(--night-surface)/0.42)]',
          'backdrop-blur-2xl backdrop-saturate-150',
          'shadow-[0_1px_0_hsl(var(--paper)/0.45)_inset,0_16px_36px_-14px_rgba(10,9,13,0.44)]',
          'dark:shadow-[0_1px_0_hsl(var(--paper)/0.14)_inset,0_18px_40px_-12px_rgba(10,9,13,0.62)]',
        )}
      >
        {/* Top inner highlight */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-3 top-px h-px bg-gradient-to-r from-transparent via-paper/60 to-transparent dark:via-paper/25"
        />

        {/* Text stack — eyebrow + caption. */}
        <div className="min-w-0">
          <p
            className={cn(
              'font-mono text-[0.5875rem] uppercase tracking-[0.20em]',
              'text-night-surface/75 dark:text-paper/75',
            )}
          >
            One work page
          </p>
          <p
            className={cn(
              'mt-0.5 whitespace-nowrap text-[0.8125rem] font-medium leading-tight tracking-tight',
              'text-night-surface dark:text-paper',
            )}
          >
            The work, maker, story, and process.
          </p>
        </div>
      </div>
    </aside>
  );
}
