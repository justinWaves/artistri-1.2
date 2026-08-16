'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';

interface ThemeProviderProps {
  children: React.ReactNode;
}

/**
 * Wraps the app in `next-themes`. Posture:
 *
 *   - Default to `dark` (the canonical, investor- / demo-facing brand
 *     expression). First-time visitors land on dark mode regardless
 *     of their OS preference. Light mode is a deliberate, warm
 *     "gallery paper" alternative reached via the in-app toggle.
 *   - Respect any stored preference. Users who explicitly chose
 *     `light`, `system`, or `dark` previously keep their selection;
 *     `defaultTheme` only applies when no value is persisted under
 *     the `storageKey`.
 *   - `enableSystem` keeps the three-state toggle working (Light /
 *     System / Dark) — system mode honours the OS preference.
 *   - Apply the theme as a class on `<html>`, which is what
 *     `globals.css` keys its `.dark` overrides off of.
 *
 * `disableTransitionOnChange` prevents the entire page from animating colors
 * during a theme swap, which looks cheap. Theme swap should feel instant.
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
      storageKey="artistri-theme"
    >
      {children}
    </NextThemesProvider>
  );
}
