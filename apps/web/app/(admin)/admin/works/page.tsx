import type { Metadata } from 'next';
import { workQueries } from '@artistri/db';

type WorkReviewItem = workQueries.WorkReviewItem;

import { Badge } from '@/components/ui/badge';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { requireAdmin } from '@/lib/auth/dashboard';
import { getSupabaseServer } from '@/lib/supabase/server';

import { WorkReviewActions } from './works-review-actions';

export const metadata: Metadata = {
  title: 'Work review — Artistrí admin',
};

export const dynamic = 'force-dynamic';

const MEDIUM_LABEL: Record<string, string> = {
  music: 'Music',
  visual_art: 'Visual art',
  film: 'Film',
  apparel: 'Apparel',
  writing: 'Writing',
  sculpture: 'Sculpture',
  food: 'Food',
  other: 'Other',
};

const STATUS_VARIANT: Record<
  string,
  'status' | 'verified' | 'provenance' | 'success' | 'warn' | 'danger'
> = {
  draft: 'status',
  submitted: 'warn',
  approved: 'verified',
  published: 'success',
  featured: 'provenance',
  archived: 'status',
  removed: 'danger',
};

/**
 * `/admin/works` — moderation queue (WS4).
 *
 * Two bands:
 *   1. Needs review — `submitted` works awaiting an approve / send-back.
 *   2. Live on the Channel — `published` + `featured`, so admins can
 *      feature, unfeature, or remove after the fact.
 *
 * Reads use the request-scoped client (admin RLS `works_admin_all`
 * sees every status); writes go through `reviewWork` (service role).
 */
export default async function AdminWorksPage() {
  await requireAdmin('/admin/works');
  const supabase = await getSupabaseServer();

  const [needsReview, live] = await Promise.all([
    workQueries
      .getWorksForReview(supabase, { statuses: ['submitted'] })
      .catch(() => [] as WorkReviewItem[]),
    workQueries
      .getWorksForReview(supabase, { statuses: ['published', 'featured'] })
      .catch(() => [] as WorkReviewItem[]),
  ]);

  return (
    <div className="space-y-12">
      <header>
        <SectionEyebrow>Works</SectionEyebrow>
        <h1 className="mt-3 font-sans text-4xl font-semibold leading-tight tracking-tight text-foreground">
          Work review
        </h1>
        <p className="mt-3 max-w-prose text-foreground-soft">
          Submitted works land here for review. Approve to publish to the
          Channel, request changes to send a draft back, or feature and remove
          live works.
        </p>
      </header>

      <ReviewBand
        eyebrow="Needs review"
        title="Awaiting your call"
        emptyLabel="No submitted works right now."
        items={needsReview}
      />

      <ReviewBand
        eyebrow="Live on the Channel"
        title="Published & featured"
        emptyLabel="Nothing is live yet."
        items={live}
      />
    </div>
  );
}

function ReviewBand({
  eyebrow,
  title,
  emptyLabel,
  items,
}: {
  eyebrow: string;
  title: string;
  emptyLabel: string;
  items: WorkReviewItem[];
}) {
  return (
    <section className="space-y-5">
      <div>
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
          {eyebrow}
        </p>
        <h2 className="mt-1 font-sans text-xl font-semibold text-foreground">
          {title}{' '}
          <span className="text-muted-foreground">({items.length})</span>
        </h2>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          {emptyLabel}
        </p>
      ) : (
        <ul className="space-y-4">
          {items.map((item) => (
            <WorkReviewRow key={item.id} item={item} />
          ))}
        </ul>
      )}
    </section>
  );
}

function WorkReviewRow({ item }: { item: WorkReviewItem }) {
  const excerpt = truncate(item.story, 220);
  const journey = truncate(item.journeyNote, 160);

  return (
    <li className="flex flex-col gap-4 rounded-lg border border-border bg-card/40 p-4 md:flex-row md:items-start">
      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-md border border-border bg-background-soft">
        {item.cover?.public_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.cover.public_url}
            alt={item.cover.alt_text ?? item.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center px-1 text-center font-medium text-[0.7rem] text-foreground-soft/40">
            {item.title}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-foreground">{item.title}</span>
          <Badge variant="medium">{MEDIUM_LABEL[item.medium] ?? item.medium}</Badge>
          <Badge variant={STATUS_VARIANT[item.status] ?? 'status'}>
            {item.status}
          </Badge>
        </div>
        <p className="text-sm text-foreground-soft">
          by {item.creator?.artist_name ?? 'Unknown creator'}
          {item.creator?.slug ? (
            <span className="text-muted-foreground"> · {item.creator.slug}</span>
          ) : null}
        </p>
        {excerpt ? (
          <p className="text-sm leading-relaxed text-foreground-soft">{excerpt}</p>
        ) : null}
        {journey ? (
          <p className="text-xs text-muted-foreground">
            Journey: {journey}
          </p>
        ) : null}
        {item.admin_review_note ? (
          <p className="text-xs text-warn">
            Last note: {item.admin_review_note}
          </p>
        ) : null}
      </div>

      <div className="shrink-0 md:pl-2">
        <WorkReviewActions workId={item.id} status={item.status} />
      </div>
    </li>
  );
}

function truncate(value: string | null, max: number): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max).trimEnd()}…`;
}
