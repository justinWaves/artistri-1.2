import type { Edition } from '@artistri/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { Surface } from '@/components/ui/surface';
import { cn } from '@/lib/cn';

interface PurchasePanelProps {
  edition: Pick<
    Edition,
    | 'id'
    | 'title'
    | 'description'
    | 'price_cents'
    | 'currency'
    | 'quantity_total'
    | 'quantity_sold'
    | 'includes_download'
    | 'is_active'
  >;
  className?: string;
}

/**
 * Static purchase panel. Real client-side flow:
 *   1. Click "Acquire" → POST /api/stripe/checkout { edition_id }
 *   2. Redirect to the returned `checkout_url`.
 *   3. Stripe webhook flips purchase → 'paid' and creates an entitlement.
 */
export function PurchasePanel({ edition, className }: PurchasePanelProps) {
  const sold = edition.quantity_sold ?? 0;
  const total = edition.quantity_total ?? null;
  const remaining = total === null ? null : Math.max(0, total - sold);
  const soldOut = remaining === 0;

  return (
    <Surface
      as="aside"
      variant="elevated"
      padding="lg"
      className={cn('relative overflow-hidden', className)}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-bronze-glow opacity-50" />

      <div className="flex items-center justify-between">
        <SectionEyebrow>Edition</SectionEyebrow>
        {total !== null && (
          <Badge variant="edition">
            {soldOut ? 'Sold out' : `Edition of ${total}`}
          </Badge>
        )}
      </div>

      <h3 className="mt-4 font-semibold text-2xl leading-tight tracking-display text-foreground">
        {edition.title}
      </h3>
      {edition.description && (
        <p className="mt-3 text-sm leading-relaxed text-foreground-soft">
          {edition.description}
        </p>
      )}

      <div className="mt-7 flex items-baseline gap-3">
        <p className="font-semibold text-4xl text-foreground">
          {formatPrice(edition.price_cents, edition.currency)}
        </p>
        {edition.includes_download && (
          <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
            Includes download
          </span>
        )}
      </div>

      {total !== null && remaining !== null && !soldOut && (
        <p className="mt-2 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
          {remaining} remaining
        </p>
      )}

      <Button
        type="button"
        disabled={!edition.is_active || soldOut}
        variant={soldOut || !edition.is_active ? 'secondary' : 'luxury'}
        size="lg"
        className="mt-7 w-full"
      >
        {soldOut ? 'Sold out' : edition.is_active ? 'Acquire' : 'Coming soon'}
      </Button>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Secure checkout via Stripe. Files delivered through signed download
        URLs you keep forever.
      </p>
    </Surface>
  );
}

function formatPrice(cents: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      maximumFractionDigits: 0,
    }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency.toUpperCase()}`;
  }
}
