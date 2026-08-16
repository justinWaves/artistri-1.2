import type { Metadata } from 'next';
import { Inter, IBM_Plex_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { FlashToasts } from '@/components/ui/flash-toasts';
import { Toaster } from '@/components/ui/toaster';
import '../styles/globals.css';

/**
 * Artistrí typography system — single-voice (2026-07).
 *
 *  - Inter         → everything textual. Headings are Inter at
 *    semibold/bold with tight tracking (the "product register" the
 *    admin desk established); body/UI runs at regular weights.
 *    The `display` role in Tailwind now resolves to this same face —
 *    the previous editorial serif (Instrument Serif) is retired.
 *  - IBM Plex Mono → provenance labels, eyebrows, IDs, edition
 *    metadata. Letterspaced uppercase mono is the "museum placard"
 *    voice and carries the premium register.
 */
const fontSans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const fontMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Artistrí — art with a real maker behind it',
    template: '%s · Artistrí',
  },
  description:
    'Artistrí is a curated discovery platform for human-authored art. Music, visual art, film, and the people who make them.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  applicationName: 'Artistrí',
  /*
   * Brand icons — interim configuration.
   *
   * The new brand ships a single 1024×1024 master (`artistri-logo.png`)
   * whose dark cosmic background reads correctly in both light and
   * dark UI chrome. Until the brand pipeline produces a proper set of
   * size variants and a real OG card, every icon role points at this
   * one asset and the browser scales as needed (PNG decoding is fine
   * at every common favicon / app-icon size).
   *
   * TODO(brand-pipeline):
   *   - Generate 16 / 32 / 192 / 512 PNG variants (or an SVG
   *     favicon derived from the new logo) so we ship smaller
   *     bytes for the browser-chrome icon roles.
   *   - Generate a true 1200×630 OG card composing the wordmark
   *     over the cosmic background; the square master will be
   *     letterboxed by every social platform until then.
   *
   * The legacy purple-and-teal favicon and brand-card were retired
   * (previously archived under `apps/web/public/brand-legacy/`,
   * since deleted) — they were intentionally never referenced here.
   */
  icons: {
    icon: [
      { url: '/brand/artistri-logo.png', sizes: '1024x1024', type: 'image/png' },
    ],
    apple: [{ url: '/brand/artistri-logo.png', sizes: '1024x1024', type: 'image/png' }],
    shortcut: ['/brand/artistri-logo.png'],
  },
  openGraph: {
    title: 'Artistrí',
    description: 'Discover art with a real maker behind it.',
    type: 'website',
    siteName: 'Artistrí',
    images: [
      {
        url: '/brand/artistri-logo.png',
        type: 'image/png',
        width: 1024,
        height: 1024,
        alt: 'Artistrí — art with a real maker behind it',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Artistrí',
    description: 'Discover art with a real maker behind it.',
    images: ['/brand/artistri-logo.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fontSans.variable} ${fontMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased">
        <ThemeProvider>
          {children}
          {/*
            Flash-toast bridge. Reads `?signedIn=1` / `?signedOut=1`
            (and any future flash keys defined in `lib/auth/flash.ts`)
            on the destination page after a server-side redirect,
            fires the corresponding toast, and strips the param from
            the URL so a refresh doesn't re-fire it.
          */}
          <FlashToasts />
          {/*
            Global toast viewport. Renders at z-[60] above every
            interactive surface in the app (nav z-30, popovers z-50).
            See `components/ui/toaster.tsx` for the z-index contract.
          */}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
