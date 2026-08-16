import { redirect } from 'next/navigation';

/**
 * `/apply` — legacy creator-application URL.
 *
 * Historically this rendered an editorial creator-intake article.
 * The full /signup → /apply/creator → /invite funnel now owns that
 * journey, so `/apply` exists only as a stable forwarding link for
 * any existing references (e.g. press, social, old footer copy).
 *
 * The downstream `/apply/creator` page renders the canonical
 * coming-soon gateway with `?accountType=creator` preselected.
 */
export default function ApplyIndexPage() {
  redirect('/apply/creator');
}
