'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { toast } from '@/components/ui/toast';
import { FLASH_KEYS, type FlashKey } from '@/lib/auth/flash';

/**
 * Listens for flash signals appended to the URL by server-side
 * redirects (see `lib/auth/flash.ts`), fires the corresponding
 * toast, then strips the key from the URL so a refresh doesn't
 * re-fire it.
 *
 * Mounted once at the root layout (`app/layout.tsx`).
 *
 * # Why `window.location.search` instead of `useSearchParams`
 *
 * `useSearchParams` would force a `<Suspense>` boundary in the root
 * layout (Next 15 requirement). Reading `window.location.search`
 * inside `useEffect` is client-only by definition, has zero SSR
 * implications, and avoids the Suspense overhead entirely.
 *
 * # Why the deferred read (`setTimeout(fn, 0)`)
 *
 * Server-action redirects in Next App Router commit the new
 * `pathname` (React state) and update `window.location` (history
 * API) in close succession, but those two are not guaranteed to
 * be visible on the *same* React tick. Reading `window.location`
 * directly inside the effect can land in the small window where
 * React has already re-rendered with the new pathname but the
 * browser hasn't yet exposed the updated URL — so the effect
 * sees `?signedIn=1` as `''`, finds no flash params, and silently
 * bails. (This is exactly why the very first sign-in toast was
 * disappearing while subsequent sign-in/out cycles worked.)
 *
 * Deferring to the next macrotask via `setTimeout(_, 0)` schedules
 * the read after both updates have landed. As a free bonus, the
 * cleanup function cancels the pending timer before React strict-
 * mode's dev double-run can fire a second toast — making this
 * dedup-free without losing strict-mode safety.
 *
 * # Why a single component instead of per-page toast() calls
 *
 *   - Sign-in success runs through several different destinations
 *     (`/admin`, `/creator`, `/discover`, custom `?redirect=`).
 *     A central handler means we don't have to remember to mount
 *     a toast call on every possible landing page.
 *   - Sign-out always lands on `/`, but the same plumbing covers
 *     it for free.
 *   - Future flashes (`passwordReset`, `inviteApproved`, etc.)
 *     just register a handler here.
 */

const FLASH_HANDLERS: Record<FlashKey, () => void> = {
  [FLASH_KEYS.signedIn]: () => {
    toast.success('Signed in');
  },
  [FLASH_KEYS.signedOut]: () => {
    toast.success('Signed out');
  },
};

export function FlashToasts() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handle = setTimeout(() => {
      const search = window.location.search;
      if (!search) return;

      const params = new URLSearchParams(search);
      let consumedAny = false;

      for (const key of Object.values(FLASH_KEYS)) {
        if (params.has(key)) {
          FLASH_HANDLERS[key]();
          params.delete(key);
          consumedAny = true;
        }
      }

      if (consumedAny) {
        const qs = params.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      }
    }, 0);

    return () => clearTimeout(handle);
  }, [pathname, router]);

  return null;
}
