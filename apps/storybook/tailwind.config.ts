import type { Config } from 'tailwindcss';
import { shadows } from '@artistri/design-tokens';

/**
 * Tailwind config for the Storybook app — mirrors the canonical
 * tokens shipped to apps/web so a component renders identically
 * in either context.
 *
 * If a token is added in `apps/web/tailwind.config.ts`, mirror it
 * here as well.
 */
const hslVar = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ['class'],
  content: [
    './stories/**/*.{ts,tsx,mdx}',
    './.storybook/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Canonical
        paper: hslVar('paper'),
        canvas: hslVar('canvas'),
        parchment: hslVar('parchment'),
        ink: hslVar('ink'),
        stone: hslVar('stone'),
        'border-clay': hslVar('border-clay'),
        surface: hslVar('surface'),
        'surface-soft': hslVar('surface-soft'),
        ember: { DEFAULT: hslVar('ember'), foreground: hslVar('ember-foreground') },
        violet: { DEFAULT: hslVar('violet'), foreground: hslVar('violet-foreground') },
        mint: { DEFAULT: hslVar('mint'), foreground: hslVar('mint-foreground') },
        discovery: {
          DEFAULT: hslVar('discovery'),
          foreground: hslVar('discovery-foreground'),
        },
        primary: { DEFAULT: hslVar('primary'), foreground: hslVar('primary-foreground') },
        'deep-plum': hslVar('deep-plum'),
        'night-surface': hslVar('night-surface'),
        'forest-shadow': hslVar('forest-shadow'),

        // Legacy brand accent kept canonical for category tags
        // (Events vertical → `brand-rose`).
        brand: {
          rose: hslVar('brand-rose'),
        },

        // Existing app surface roles
        background: hslVar('background'),
        foreground: hslVar('foreground'),
        muted: { DEFAULT: hslVar('muted'), foreground: hslVar('muted-foreground') },
        border: hslVar('border'),
        'border-strong': hslVar('border-strong'),
        card: { DEFAULT: hslVar('card'), foreground: hslVar('card-foreground') },
        destructive: { DEFAULT: hslVar('destructive'), soft: hslVar('destructive-soft') },
        ring: hslVar('ring'),
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        card: 'var(--radius-card)',
        pill: 'var(--radius-pill)',
      },
      letterSpacing: { eyebrow: '0.18em' },
      boxShadow: {
        whisper: shadows.whisper,
        ambient: shadows.ambient,
        soft: 'var(--shadow-soft)',
        elevated: 'var(--shadow-elevated)',
        'glow-ember': 'var(--shadow-glow-ember)',
        'glow-violet': 'var(--shadow-glow-violet)',
      },
    },
  },
  plugins: [],
};

export default config;
