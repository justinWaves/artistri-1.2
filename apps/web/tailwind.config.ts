import type { Config } from 'tailwindcss';
import { shadows } from '@artistri/design-tokens';

/*
 * Tailwind configuration for @artistri/web.
 *
 * Two coexisting token systems live here:
 *
 *   1. CANONICAL (Milestone 3+) — `paper`, `canvas`, `parchment`,
 *      `ink`, `ember`, `violet`, `mint`, `discovery`, `surface`,
 *      `border-clay`, `radius-card`, `shadow-soft`. New components
 *      must use these.
 *
 *   2. LEGACY (red-led brand) — `accent`, `brand-red*`, `bronze`,
 *      `verdigris`. Retained for the existing root login + marketing
 *      surfaces until they migrate to canonical.
 */

/**
 * Helper that wraps a CSS variable name in `hsl(var(--name) / <alpha-value>)`,
 * which is what makes `bg-background/80` and friends work transparently with
 * Tailwind's alpha modifier syntax.
 */
const hslVar = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ['class'],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
    // Pull in canonical UI primitives shipped from packages/ui so
    // their dynamic class strings (e.g. ContentVerticalTag color
    // lookup tables) survive Tailwind's purge.
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1.25rem',
        md: '2rem',
        lg: '3rem',
      },
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1180px',
        '2xl': '1280px',
      },
    },
    extend: {
      colors: {
        /* ----- CANONICAL ----- */

        // Warm gallery foundations.
        // Paper is the callout surface (stays cream in dark mode
        // for dropdowns / floating panels). `foreground` is the
        // matching dark-ink text color that holds contrast on the
        // cream panel in BOTH themes — use `text-paper-foreground`
        // for any text placed directly on `bg-paper`.
        paper: {
          DEFAULT: hslVar('paper'),
          foreground: hslVar('paper-foreground'),
        },
        canvas: hslVar('canvas'),
        // Page surface (the content panel inside the shell frame).
        // Swaps light↔dark unlike `paper`. See globals.css for the
        // role token definition.
        page: hslVar('page'),
        parchment: hslVar('parchment'),
        ink: hslVar('ink'),
        stone: hslVar('stone'),
        'border-clay': hslVar('border-clay'),

        // Surfaces (semantic).
        surface: hslVar('surface'),
        'surface-soft': hslVar('surface-soft'),

        // Canonical accents (use with restraint).
        ember: {
          DEFAULT: hslVar('ember'),
          foreground: hslVar('ember-foreground'),
        },
        violet: {
          DEFAULT: hslVar('violet'),
          foreground: hslVar('violet-foreground'),
        },
        mint: {
          DEFAULT: hslVar('mint'),
          foreground: hslVar('mint-foreground'),
        },

        // Semantic discovery alias (= violet).
        discovery: {
          DEFAULT: hslVar('discovery'),
          foreground: hslVar('discovery-foreground'),
        },

        // Canonical primary action token.
        primary: {
          DEFAULT: hslVar('primary'),
          foreground: hslVar('primary-foreground'),
        },

        // Dark depth foundations (used as decorative layers in light).
        'deep-plum': hslVar('deep-plum'),
        'night-surface': hslVar('night-surface'),
        'forest-shadow': hslVar('forest-shadow'),

        // Channel Stage — CRT TV chassis ("real TV" model). Chassis
        // themes with the room; `tv-glass-base` stays dark glass in
        // both themes. Consumed by <ChannelBezel>.
        'tv-chassis': hslVar('tv-chassis'),
        'tv-chassis-rim': hslVar('tv-chassis-rim'),
        'tv-chassis-shadow': hslVar('tv-chassis-shadow'),
        'tv-glass-base': hslVar('tv-glass-base'),

        /* ----- EXISTING APP TOKENS ----- */

        background: hslVar('background'),
        'background-soft': hslVar('background-soft'),
        'background-elev': hslVar('background-elev'),
        foreground: hslVar('foreground'),
        'foreground-soft': hslVar('foreground-soft'),

        muted: {
          DEFAULT: hslVar('muted'),
          foreground: hslVar('muted-foreground'),
        },

        border: hslVar('border'),
        'border-strong': hslVar('border-strong'),

        card: {
          DEFAULT: hslVar('card'),
          foreground: hslVar('card-foreground'),
        },

        /* ----- LEGACY (red-led brand) ----- */

        // `accent` here resolves to the LEGACY red — see `--accent` in
        // globals.css. New components should prefer `ember` instead.
        accent: {
          DEFAULT: hslVar('accent'),
          foreground: hslVar('accent-foreground'),
          muted: hslVar('accent-muted'),
        },

        // Legacy brand palette (#CA0013 system).
        brand: {
          red: hslVar('brand-red'),
          'red-deep': hslVar('brand-red-deep'),
          rose: hslVar('brand-rose'),
          blush: hslVar('brand-blush'),
          oxblood: hslVar('brand-oxblood'),
        },

        // Supporting accents (legacy).
        bronze: {
          DEFAULT: hslVar('bronze'),
          soft: hslVar('bronze-soft'),
        },
        verdigris: {
          DEFAULT: hslVar('verdigris'),
          soft: hslVar('verdigris-soft'),
        },

        destructive: {
          DEFAULT: hslVar('destructive'),
          soft: hslVar('destructive-soft'),
        },
        success: hslVar('success'),
        warn: hslVar('warn'),

        ring: hslVar('ring'),
      },
      fontFamily: {
        // Single-voice system (2026-07): `display` is a ROLE, not a face.
        // It resolves to the same Inter stack as `sans`; headings get their
        // display character from weight (semibold/bold) + tight tracking,
        // set by the global h1–h6 rule in globals.css. The legacy editorial
        // serif (Instrument Serif) and the reserved "The Seasons" face are
        // retired — existing `font-display` / `font-seasons` call sites keep
        // working and now render Inter.
        display: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        seasons: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        card: 'var(--radius-card)',   // canonical 28px
        pill: 'var(--radius-pill)',   // canonical 999px
      },
      maxWidth: {
        prose: '680px',
        reading: '760px',
        page: '1180px',
        wide: '1440px',
      },
      letterSpacing: {
        display: '-0.025em',
        eyebrow: '0.18em',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
        enter: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      boxShadow: {
        whisper: shadows.whisper,
        ambient: shadows.ambient,
        raised: shadows.raised,
        floating: shadows.floating,
        // Canonical premium shadow — `0 24px 80px rgba(10,9,13,.10)`.
        soft: 'var(--shadow-soft)',
        elevated: 'var(--shadow-elevated)',
        // Canonical accent glows.
        'glow-ember': 'var(--shadow-glow-ember)',
        'glow-violet': 'var(--shadow-glow-violet)',
        // Legacy brand-red focus glow — kept for the existing CTAs.
        'glow-red':
          '0 0 0 1px hsl(var(--accent) / 0.18), 0 12px 32px -12px hsl(var(--accent) / 0.45)',
      },
    },
  },
  plugins: [],
};

export default config;
