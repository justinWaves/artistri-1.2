# Artistrí — Storybook

> Storybook is the canonical surface for the Artistrí design system.
> It is where every primitive in `packages/ui` is documented, demoed,
> and verified against light + dark mode.

## Why Storybook exists

Three reasons:

1. **Component canon.** Storybook is the source of truth for what a
   `<Button variant="primary">` looks and behaves like. If
   Storybook and the production app disagree, Storybook is right
   and the production app is broken.
2. **Theming verification.** Light / dark + reduced-motion can be
   toggled on every story, so we catch theme regressions before
   they ship.
3. **Design / engineering shared language.** Designers can review
   tokens and primitives without spinning up the full app.

## How to run it

```bash
# from the repo root
pnpm install            # one-time, after pulling the milestone
pnpm storybook          # starts Storybook on http://localhost:6006

pnpm build:storybook    # produces a static build at apps/storybook/storybook-static
```

Internally these scripts proxy to:

```bash
pnpm --filter @artistri/storybook storybook
pnpm --filter @artistri/storybook build-storybook
```

## What belongs in Storybook

In: every component exported from `packages/ui/src/index.ts`. That
includes:

- Brand tokens (color, type, radius, shadow, motion) as MDX docs.
- Primitives: `Button`, `Input`, `Badge`, `Surface`, `Card`,
  `Wordmark`, `EmptyState`.
- Domain primitives: `AccountTypeCard`, `WorkCard`, `JourneyCard`.

Out:

- Page compositions (those live in `apps/web` and ship via the
  app, not Storybook).
- One-off feature components (until they're promoted to
  `packages/ui`).
- Server-only React components (RSC). Storybook is a client
  rendering environment.

## How to add a story

1. Co-locate the story with the component:

   ```
   packages/ui/src/button/
     Button.tsx
     Button.stories.tsx
     index.ts
   ```

2. Use the `Meta` + `StoryObj` pattern from `@storybook/react`:

   ```ts
   import type { Meta, StoryObj } from "@storybook/react";
   import { Button } from "./Button";

   const meta: Meta<typeof Button> = {
     title: "Primitives/Button",
     component: Button,
     parameters: { layout: "centered" },
     tags: ["autodocs"],
   };
   export default meta;

   type Story = StoryObj<typeof Button>;

   export const Primary: Story = { args: { variant: "primary", children: "Sign in" } };
   export const Support: Story = { args: { variant: "support", children: "Support creator" } };
   ```

3. Use `args` for variants. Don't render multiple variants in a
   single story unless it's a deliberate gallery.

4. For visual gallery stories (e.g. "all sizes"), name the story
   `Sizes`, `Variants`, `States` — verb-free, plural noun.

## Light / dark testing

Storybook is configured with the `@storybook/addon-themes` decorator.
The theme switcher in the toolbar toggles the `dark` class on the
root, mirroring how `next-themes` does it in production.

To verify a component:

1. Open the story.
2. Toggle dark mode in the toolbar.
3. Toggle reduced-motion in the OS or the addon (where supported).
4. Verify focus states with keyboard.

## How to keep UI canonical

A simple rule: **if you find yourself writing styles in
`apps/web/components/` that should live in `packages/ui`, stop and
move them.**

Quarterly, do a sweep:

- Walk `apps/web/components/`.
- For each component, ask: is this used on more than one page? Is
  it visually defined by tokens? Is it accessible? If yes to all
  three, move it to `packages/ui` and add a story.

This is how the design system stays small and the apps stay
consistent.

## Storybook addons in use

| Addon | What it does |
|---|---|
| `@storybook/addon-essentials` | Controls, docs, viewport, backgrounds |
| `@storybook/addon-a11y` | Surface accessibility violations per story |
| `@storybook/addon-themes` | Light / dark theme toggle |

## When Storybook breaks

- If a story renders blank, check that the component is exported
  from the package's `src/index.ts`.
- If themes don't apply, verify the global decorator in
  `apps/storybook/.storybook/preview.ts` is wrapping the story
  with the `<html class="dark">` root context.
- If tokens are missing, confirm `apps/storybook` imports
  `@artistri/design-tokens` and the global stylesheet.

## Reference

- Component package: `packages/ui/`
- Design tokens: `packages/design-tokens/`
- Storybook app: `apps/storybook/`
