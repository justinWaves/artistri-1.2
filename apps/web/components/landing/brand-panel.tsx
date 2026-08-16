import { cn } from '@/lib/cn';
import { CultureTags } from './culture-tags';
import { MakerScene } from './maker-scene';
import { ProvenanceBadge } from './provenance-badge';

interface BrandPanelProps {
  className?: string;
}

/**
 * Right side of the gateway — pitch-deck cover treatment.
 *
 * The brand panel is the **editorial** half of the root gateway.
 * Its only job is to explain what Artistrí is in one breath. The
 * full account-choice surface lives on `/signup`; the four account
 * pathway cards used to live here and were intentionally removed
 * to give this panel back its whitespace.
 *
 *   ┌─ aside (transparent · shares gateway atmosphere) ─────────┐
 *   │                                                            │
 *   │              WORK · STORY · COLLECTION                     │
 *   │                                                            │
 *   │       Rebuilding how creators, curators, and               │
 *   │              collectors connect.                            │
 *   │                                                            │
 *   │     Artistrí gives original work a place to live —         │
 *   │     with the maker, story, process, and path to            │
 *   │       collect all in one editorial page.                   │
 *   │                                                            │
 *   │       [MUSIC] [VISUAL ART] [PHYSICAL ART] [FOOD] [EVENTS]  │
 *   │                                                            │
 *   │              ┌──────────────────────────────┐              │
 *   │              │       Editorial image         │              │
 *   │              │     ┌──────────────────┐       │             │
 *   │              │     │  ONE WORK PAGE   │       │             │
 *   │              │     └──────────────────┘       │             │
 *   │              └──────────────────────────────┘              │
 *   │                                                            │
 *   └────────────────────────────────────────────────────────────┘
 *
 * # Positioning (2026-05-15)
 *
 * Headline shifted from "the dedicated channel for human-made
 * culture" to "Rebuilding how creators, curators, and collectors
 * connect." — moves from an abstract category claim to a clearer
 * product thesis. The previous copy repeated "human-made" three
 * times across hero, body, and overlay, which began to read as
 * marketing slogan rather than product. The new line names the
 * three audiences the product is for and the verb it does for
 * them, then the body explains how (work + maker + story +
 * process + path to collect, in one page). See
 * `docs/PRODUCT.md` for the canonical thesis.
 *
 * # Headline mode (2026-05-12)
 *
 * The headline now uses **Product H1** (`.product-title` — Inter
 * semibold, sentence-case, tight negative tracking). Earlier the
 * panel used the editorial display serif (`.display-title`), but
 * the gateway is the single most important decision surface in the
 * product, and the bolder sans/grotesk reads as "system-level
 * confidence" instead of poetic invitation. Reserve `.display-title`
 * for storytelling surfaces (`/discover`, `/about`).
 *
 * Centered in a `max-w-[42rem]` column for editorial breathing
 * room (Instagram-login pacing, pitch-deck-cover composition).
 * Atmosphere lives on the gateway shell (`.bg-artistri-auth`); both
 * panels share one ink/paper world.
 *
 * Tags consume the canonical `<ContentVerticalTag />` from
 * `@artistri/ui`, sourced from `CONTENT_VERTICALS`. Literature is
 * intentionally not in the launch row (see
 * `docs/PRODUCT_ARCHITECTURE.md` § Content Verticals).
 *
 * Layout: viewport-locked on desktop. The image is constrained to
 * a calm height so the page doesn't fight the footer; the
 * `<ProvenanceBadge>` is anchored bottom-center on the image as a
 * provenance/credentialing mark (not a second CTA, not a feature
 * panel). Visibility: hidden below `lg` by the gateway shell.
 */
export function BrandPanel({ className }: BrandPanelProps) {
  return (
    <aside
      aria-label="Artistrí — rebuilding how creators, curators, and collectors connect."
      className={cn(
        'relative flex flex-1 flex-col overflow-hidden bg-transparent',
        'border-l border-border-clay/40',
        className,
      )}
    >
      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[42rem] flex-1 flex-col items-center justify-center gap-9 px-8 py-10 text-center xl:gap-11 xl:px-12 xl:py-14 2xl:gap-12 2xl:py-16">
        <header className="flex flex-col items-center gap-5 xl:gap-6">
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.22em] text-muted-foreground">
            Work · Story · Collection
          </p>

          {/*
            Product H1 — bold sans/grotesk, sentence-case. Sized to
            sit just under the visual weight of the wordmark on the
            left side.

            `max-w-[20rem] xl:max-w-[26rem]` constrains the h2 so
            `text-balance` can spread the 9-word phrase across three
            deliberate lines at standard desktop widths:

                Rebuilding how creators,
                curators, and collectors
                connect.

            Without the max-w the full `max-w-[42rem]` container lets
            the sentence fill ~2 lines, which reads as a single flat
            statement. Three lines reads as a cadenced pitch.
          */}
          <h2 className="product-title mx-auto max-w-[20rem] text-balance text-[2.125rem] leading-[1.06] xl:max-w-[26rem] xl:text-[2.625rem] 2xl:max-w-[30rem] 2xl:text-[2.875rem]">
            Rebuilding how creators, curators, and collectors connect.
          </h2>

          <p className="max-w-[42ch] text-pretty text-[0.9375rem] leading-relaxed text-foreground-soft xl:text-base">
            Artistrí gives original work a place to live — with the maker,
            story, process, and path to collect in one editorial page.
          </p>
        </header>

        {/* w-full div ensures the tag row wraps correctly inside
            a flex-col items-center parent — without it the <ul>
            can size to content and overflow the viewport. */}
        <div className="w-full">
          <CultureTags className="justify-center" />
        </div>

        {/* Editorial image object — bounded so the panel breathes
            and the footer stays in view. The ProvenanceBadge is
            anchored bottom-center as a credentialing mark on the
            photograph (think wax seal, museum object label). It
            is never a CTA, never a feature explainer. */}
        <MakerScene
          className="w-full max-w-[36rem]"
          overlay={
            <ProvenanceBadge className="absolute bottom-4 left-1/2 -translate-x-1/2 sm:bottom-5 xl:bottom-6" />
          }
        />
      </div>
    </aside>
  );
}
