import { PublicFooter } from '@/components/public/public-footer';
import { SiteHeader } from '@/components/site-header';

/**
 * Layout for the `/terms` and `/privacy` surfaces.
 *
 * # Why a dedicated route group
 *
 * Legal pages aren't quite "marketing" (no editorial chrome
 * makes sense above them) and aren't quite "public/product" (no
 * commerce navigation belongs here either). The `(legal)` route
 * group lets us pin a minimal SiteHeader + canonical PublicFooter
 * shell without inheriting either the marketing layout's hero
 * spacing or the public layout's app navigation defaults.
 *
 * The shell is intentionally the canonical site header + the
 * canonical public footer so a user can always find their way
 * back to the brand mark and the other legal page from any legal
 * surface — no orphan deep-links.
 */
export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader variant="minimal" />
      {/*
        `min-h-[60vh]` matches the marketing/public layouts so the
        footer never collapses up against a short legal page on
        large monitors. The actual document column is the responsibility
        of `<LegalPageShell>`.
      */}
      <main className="min-h-[60vh]">{children}</main>
      <PublicFooter />
    </>
  );
}
