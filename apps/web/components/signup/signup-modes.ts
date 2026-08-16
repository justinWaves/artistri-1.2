/**
 * Signup mode definitions — the four ways into Artistrí.
 *
 * Single source of truth for the `/signup` mode selector. Add or
 * change a mode here and it propagates to:
 *   - the active preview panel (SignupModePreview)
 *   - the compact mode selector grid (SignupModeSelector)
 *   - the shared state context (SignupModeProvider)
 *
 * # Route mapping
 *
 *   Collector → /signup/collector  (placeholder until intake ships)
 *   Creator   → /apply/creator
 *   Curator   → /apply/curator
 *   Venue     → /apply/venue
 *
 * # Accent palette
 *
 * Mirrors the launch-vertical accent system on the root gateway so
 * the four modes read as siblings to the Music / Visual Art / Food /
 * Events tag row:
 *
 *   collector → ember
 *   creator   → violet
 *   curator   → mint
 *   venue     → ember (rose-adjacent)
 */

export type SignupModeId = 'collector' | 'creator' | 'curator' | 'venue';

export type SignupModeAccent = 'ember' | 'violet' | 'mint' | 'rose';

export interface SignupMode {
  id: SignupModeId;
  /** Short label for the compact selector pill. */
  label: string;
  /** Verb form for the selector subtitle ("Collect", "Release", ...). */
  verb: string;
  /**
   * Short 2–3 word supporting line shown inside the role card beneath
   * the mono-caps verb. Functions as a quiet visual rhyme, not a
   * sentence — the role cards are CTA buttons, not content cards, so
   * the third line must read as a footnote (e.g. "Collect culture",
   * "Release work"). The fuller editorial sentence lives on the
   * cinematic preview card to its left/below instead.
   */
  clarifier: string;
  /** Mono uppercase eyebrow shown over the preview. */
  eyebrow: string;
  /** Display title shown on the preview. */
  title: string;
  /** Body copy shown under the preview title. */
  body: string;
  /**
   * Primary CTA label for this mode. Unified to the "Continue as X"
   * format across roles so the sticky mobile bar, the preview's
   * aria-label, and any other CTA surface always agree.
   *
   * Even though some destinations are `/apply/*` (Creator, Curator,
   * Venue) and others are `/signup/*` (Collector), users don't see
   * the route — they see the action. "Continue" is the action.
   */
  cta: string;
  /** Destination route. */
  href: string;
  /** Preview asset path under apps/web/public/. */
  imageSrc: string;
  /** Canonical accent for eyebrow / rail / focus ring / glow. */
  accent: SignupModeAccent;
}

export const SIGNUP_MODES = [
  {
    id: 'collector',
    label: 'Collector',
    verb: 'Collect',
    clarifier: 'Collect culture',
    eyebrow: 'For collectors',
    title: 'Collect original work.',
    body: 'Build a real cultural library — saves, editions, downloads, and credits.',
    cta: 'Continue as Collector',
    href: '/signup/collector',
    imageSrc: '/images/signup/artistri-collector-card-image.png',
    accent: 'ember',
  },
  {
    id: 'creator',
    label: 'Creator',
    verb: 'Release',
    clarifier: 'Release work',
    eyebrow: 'For creators',
    title: 'Release your work.',
    body: 'Share original work with story, provenance, and Journey.',
    cta: 'Continue as Creator',
    href: '/apply/creator',
    imageSrc: '/images/signup/artistri-creator-card-image.png',
    accent: 'violet',
  },
  {
    id: 'curator',
    label: 'Curator',
    verb: 'Shape',
    clarifier: 'Shape taste',
    eyebrow: 'For curators',
    title: 'Shape taste.',
    body: 'Build collections, scenes, and context around human-made culture.',
    cta: 'Continue as Curator',
    href: '/apply/curator',
    imageSrc: '/images/signup/artistri-curator-card-image.png',
    accent: 'mint',
  },
  {
    id: 'venue',
    label: 'Venue',
    verb: 'Host',
    clarifier: 'Host culture',
    eyebrow: 'For venues',
    title: 'Host culture.',
    body: 'Program events, drops, dinners, residencies, and performances.',
    cta: 'Continue as Venue',
    href: '/apply/venue',
    imageSrc: '/images/signup/artistri-venue-card-image.png',
    accent: 'rose',
  },
] as const satisfies ReadonlyArray<SignupMode>;

/** Default mode shown on first paint. */
export const DEFAULT_SIGNUP_MODE: SignupModeId = 'collector';

/* -------------------- Tailwind class lookups -------------------- */

/**
 * Accent → Tailwind class set. Colocated with the data so any new
 * mode/accent combination is added in one place.
 *
 * Keep tokens canonical: `ember`, `violet`, `mint`, `brand-rose`.
 */
export const ACCENT_CLASSES: Record<SignupModeAccent, {
  text: string;
  bg: string;
  bgSoft: string;
  ring: string;
  glow: string;
  border: string;
}> = {
  ember: {
    text:   'text-ember',
    bg:     'bg-ember',
    bgSoft: 'bg-ember/12',
    ring:   'focus-visible:ring-ember',
    glow:   'shadow-glow-ember',
    border: 'border-ember/40',
  },
  violet: {
    text:   'text-violet',
    bg:     'bg-violet',
    bgSoft: 'bg-violet/14',
    ring:   'focus-visible:ring-violet',
    glow:   'shadow-glow-violet',
    border: 'border-violet/40',
  },
  mint: {
    text:   'text-mint',
    bg:     'bg-mint',
    bgSoft: 'bg-mint/14',
    ring:   'focus-visible:ring-mint',
    // Mint has no dedicated glow token — reuse violet for tonal warmth.
    glow:   'shadow-glow-violet',
    border: 'border-mint/45',
  },
  rose: {
    text:   'text-brand-rose',
    bg:     'bg-brand-rose',
    bgSoft: 'bg-brand-rose/12',
    ring:   'focus-visible:ring-brand-rose',
    glow:   'shadow-glow-ember',
    border: 'border-brand-rose/45',
  },
};
