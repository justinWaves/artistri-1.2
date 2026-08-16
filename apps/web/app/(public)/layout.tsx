import { PublicFooter } from '@/components/public/public-footer';
import { SiteHeader } from '@/components/site-header';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      {/*
        `pb-24 sm:pb-32` replaces the `mt-32` the retired `SiteFooter`
        carried on itself, so DB-backed product surfaces (`/discover`,
        `/creators/[slug]`, `/works/[…]`, `/collections/[…]`) don't
        crowd into the new compact footer at the bottom of the page.
      */}
      <main className="min-h-[60vh] pb-24 sm:pb-32">{children}</main>
      <PublicFooter />
    </>
  );
}
