import { PublicFooter } from '@/components/public/public-footer';
import { SiteHeader } from '@/components/site-header';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    /*
      Marketing keeps the atmospheric backdrop (ember/mint blooms).
      It used to be painted site-wide; product surfaces are now flat,
      so `data-atmosphere` opts this route group into the
      viewport-fixed `body::before` layer (see globals.css).
    */
    <div data-atmosphere="ambient">
      <SiteHeader />
      {/*
        `pb-24 sm:pb-32` replaces the `mt-32` the retired `SiteFooter`
        used to carry on itself. Without it, short marketing pages
        (e.g. `/about`) sit tight against the new compact footer.
      */}
      <main className="min-h-[60vh] pb-24 sm:pb-32">{children}</main>
      <PublicFooter />
    </div>
  );
}
