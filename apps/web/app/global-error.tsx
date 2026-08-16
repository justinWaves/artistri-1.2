'use client';

import { useEffect } from 'react';

/**
 * Last-resort error boundary.
 *
 * Next.js renders this ONLY when an error escapes the root layout
 * itself — e.g. a font loader throws, a provider in `app/layout.tsx`
 * crashes, or anything else upstream of `app/error.tsx`. In that
 * world we can't assume Tailwind has loaded, fonts have loaded, or
 * theme providers are mounted. So we render a hand-styled, fully
 * inline document that depends on nothing.
 *
 * The route-segment safety net is `app/error.tsx`; this file exists
 * purely so that the user STILL sees something branded and useful
 * even when the layout itself is the failure mode. Together they
 * guarantee the "Application error" white screen never reaches a
 * real user.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[app/global-error] layout-level failure', {
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          background: '#0b0a0d',
          color: '#f7f3ec',
          textAlign: 'center',
          lineHeight: 1.5,
        }}
      >
        <div style={{ maxWidth: '34rem', width: '100%' }}>
          <p
            style={{
              fontSize: '11px',
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: 'rgba(247, 243, 236, 0.6)',
              marginBottom: '12px',
              fontFamily:
                'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
            }}
          >
            artistrí
          </p>
          <h1
            style={{
              fontSize: '32px',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              margin: '0 0 16px',
              lineHeight: 1.1,
            }}
          >
            We hit a snag.
          </h1>
          <p
            style={{
              fontSize: '15px',
              color: 'rgba(247, 243, 236, 0.75)',
              margin: '0 0 32px',
            }}
          >
            Something failed before the page could load. Try again, or head
            back to Artistrí.
          </p>
          <div
            style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={reset}
              style={{
                padding: '12px 22px',
                borderRadius: '10px',
                border: '1px solid rgba(247, 243, 236, 0.18)',
                background: '#f7f3ec',
                color: '#0b0a0d',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Try again
            </button>
            {/*
              `<a>` not `<Link>` is intentional here. This file
              runs when the root layout itself has failed — we
              can't rely on the Next.js router context being
              healthy. A native anchor + hard navigation is the
              safest fallback to get the user back to a working
              surface. Disabling the lint rule for this single
              link rather than the whole file.
            */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                padding: '12px 22px',
                borderRadius: '10px',
                border: '1px solid rgba(247, 243, 236, 0.22)',
                color: '#f7f3ec',
                fontSize: '14px',
                fontWeight: 500,
                textDecoration: 'none',
                background: 'transparent',
              }}
            >
              Back to Artistrí
            </a>
          </div>
          {error.digest ? (
            <p
              style={{
                marginTop: '32px',
                fontSize: '11px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'rgba(247, 243, 236, 0.45)',
                fontFamily:
                  'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
              }}
            >
              Reference {error.digest}
            </p>
          ) : null}
        </div>
      </body>
    </html>
  );
}
