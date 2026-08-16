import type { NextConfig } from 'next';

/**
 * Baseline security response headers, applied to every route.
 *
 * # What's here
 *
 *   - `X-Content-Type-Options: nosniff` — disables MIME sniffing so a
 *     surprise asset (uploaded image, future user content) can't be
 *     reinterpreted as HTML / JS by Internet Explorer-era browsers
 *     and the legacy code paths inside Chrome.
 *   - `X-Frame-Options: SAMEORIGIN` — blocks third-party iframing of
 *     any Artistrí page. Critical for `/invite`, which collects
 *     consent + PII and was being shared via QR codes that an
 *     attacker could re-wrap inside an embedded frame on a lookalike
 *     domain to phish UTM-tagged "early access" flows.
 *   - `Referrer-Policy: strict-origin-when-cross-origin` — outbound
 *     links and analytics never leak the full path or query of the
 *     originating page. Keeps `?source=…`, `?utm_*`, and `?role=…`
 *     out of third-party referrer logs.
 *   - `Permissions-Policy` — disables high-risk hardware features we
 *     never use (camera/mic/geolocation) and opts out of the legacy
 *     `interest-cohort` (FLoC) plus the newer `browsing-topics` API
 *     so the site doesn't participate in cross-site behavioural
 *     tracking signals.
 *   - `Strict-Transport-Security` — Vercel sets this on the canonical
 *     domain already; pinning it here means it ships consistently
 *     across preview deployments and any future host.
 *
 * # What's NOT here yet
 *
 * No `Content-Security-Policy`. CSP for a Next 15 app needs a
 * per-request nonce wired through middleware (Next's inline runtime
 * scripts won't run under a strict `script-src` without one), and
 * the rollout requires a `Content-Security-Policy-Report-Only` shake-
 * down period against real traffic before flipping enforcement on.
 * That's a separate, deliberate change. Until then, the XSS posture
 * leans on React's auto-escaping (no `dangerouslySetInnerHTML`
 * anywhere in the codebase), zero user-controlled `href`/`src`
 * sinks, and the headers above.
 *
 * Header values are static so Next can apply them at the edge without
 * per-request work.
 */
const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value:
      'camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=()',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Promoted out of `experimental` in Next 15.
  typedRoutes: true,
  // Hide the Next.js floating dev indicator (the small "N" in the corner
  // during dev). It was confusing the design review on the auth gateway.
  // Only affects `next dev` — it never ships in production builds anyway.
  devIndicators: false,
  // Allow @artistri/* workspace packages to be transpiled by Next.
  transpilePackages: [
    '@artistri/analytics',
    '@artistri/api',
    '@artistri/auth',
    '@artistri/db',
    '@artistri/design-tokens',
    '@artistri/media',
    '@artistri/schemas',
    '@artistri/types',
  ],
  images: {
    remotePatterns: [
      // Cloudflare R2 public origins
      { protocol: 'https', hostname: '*.r2.cloudflarestorage.com' },
      { protocol: 'https', hostname: '*.r2.dev' },
      // Cloudflare Images CDN
      { protocol: 'https', hostname: 'imagedelivery.net' },
    ],
  },
  async headers() {
    return [
      {
        // Apply to every route. Next.js handles its own static asset
        // matching internally for `_next/static`, so the headers ride
        // along to those too — including the bundle which is what
        // `nosniff` actually cares about.
        source: '/:path*',
        headers: SECURITY_HEADERS,
      },
    ];
  },
  async redirects() {
    return [
      // The public logged-out discovery feed was retired — discovery
      // now lives inside the App Shell at /app/discover (the Channel).
      // Keep this permanent redirect so old links / bookmarks survive;
      // unauthenticated hits then bounce through the /app gateway to
      // sign-in with `?redirect=/app/discover`.
      { source: '/discover', destination: '/app/discover', permanent: true },
      // Legacy `(creator)` workspace → App Shell (WS3).
      { source: '/creator', destination: '/app/create', permanent: true },
      {
        source: '/creator/onboarding',
        destination: '/app/onboarding',
        permanent: true,
      },
      { source: '/creator/works', destination: '/app/works', permanent: true },
      {
        source: '/creator/works/new',
        destination: '/app/create',
        permanent: true,
      },
      {
        source: '/creator/works/:workId/edit',
        destination: '/app/works',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
