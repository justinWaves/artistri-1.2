'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

import {
  DEFAULT_SIGNUP_MODE,
  SIGNUP_MODES,
  type SignupModeId,
} from './signup-modes';

interface SignupModeContextValue {
  activeMode: SignupModeId;
  setActiveMode: (id: SignupModeId) => void;
}

const SignupModeContext = React.createContext<SignupModeContextValue | null>(null);

/**
 * State + prefetch context for the `/signup` mode-selector gateway.
 *
 * Replaces the older `SignupGateway` component. The page layout now
 * places `<SignupModePreview>` and `<SignupModeSelector>` in
 * different grid cells (preview lives on the left under the intro on
 * desktop; selectors live on the right, vertically centered), so a
 * single bundled child component no longer fits. Lifting state into
 * a context keeps the two pieces in sync without prop-drilling.
 *
 * # Prefetch
 *
 * All four mode routes are prefetched on mount via `router.prefetch`
 * so the eventual navigation is instant — important now that the
 * desktop selectors themselves navigate (they're `<Link>` cards, not
 * just preview triggers).
 */
export function SignupModeProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [activeMode, setActiveMode] = React.useState<SignupModeId>(
    DEFAULT_SIGNUP_MODE,
  );

  React.useEffect(() => {
    SIGNUP_MODES.forEach((m) => router.prefetch(m.href));
  }, [router]);

  const value = React.useMemo<SignupModeContextValue>(
    () => ({ activeMode, setActiveMode }),
    [activeMode],
  );

  return (
    <SignupModeContext.Provider value={value}>
      {children}
    </SignupModeContext.Provider>
  );
}

/**
 * Read the active mode + setter from the gateway context. Throws if
 * called outside `<SignupModeProvider>` to surface integration bugs
 * loudly during development.
 */
export function useSignupMode(): SignupModeContextValue {
  const ctx = React.useContext(SignupModeContext);
  if (!ctx) {
    throw new Error(
      'useSignupMode must be used inside <SignupModeProvider>.',
    );
  }
  return ctx;
}
