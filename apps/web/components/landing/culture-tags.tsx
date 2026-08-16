import { ContentVerticalTagRow } from '@artistri/ui';

import { cn } from '@/lib/cn';

interface CultureTagsProps {
  className?: string;
}

/**
 * Cultural surface area — the **launch** content verticals
 * Artistrí ships with: Music, Visual Art, Physical Art, Food,
 * Events. Source of truth lives in `@artistri/product-types`
 * (`CONTENT_VERTICALS`); the visual treatment lives in
 * `@artistri/ui` (`<ContentVerticalTag />`).
 *
 * Literature/Writing is intentionally **not** a launch vertical
 * — see `docs/PRODUCT_ARCHITECTURE.md` § Content Verticals for
 * the rationale.
 *
 * This wrapper exists only so the landing page can colocate
 * spacing decisions (`mt-1`, etc.) without leaking layout into
 * the canonical primitive.
 */
export function CultureTags({ className }: CultureTagsProps) {
  return (
    <ContentVerticalTagRow
      variant="solid"
      size="md"
      className={cn('justify-center', className)}
    />
  );
}
