# The Seasons (display font)

Drop the licensed font files for **The Seasons** in this folder, then
follow the wiring steps below. Until the files are present, `font-seasons`
falls back to the configured display serif (Instrument Serif) so layouts
keep rendering.

## Required files

Recommended (any subset that covers the weights/styles you ship):

```
TheSeasons-Regular.woff2
TheSeasons-Italic.woff2
TheSeasons-Bold.woff2          (optional)
TheSeasons-Medium.woff2        (optional)
```

`woff2` is preferred. Add `woff` fallbacks only if you need to support
ancient browsers.

## Wiring (after dropping the files)

In `apps/web/app/layout.tsx`, add a `next/font/local` declaration and
expose it as `--font-seasons`. Example:

```ts
import localFont from 'next/font/local';

const fontSeasons = localFont({
  src: [
    { path: '../public/fonts/the-seasons/TheSeasons-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../public/fonts/the-seasons/TheSeasons-Italic.woff2',  weight: '400', style: 'italic' },
  ],
  variable: '--font-seasons',
  display: 'swap',
  preload: true,
});
```

Then add `${fontSeasons.variable}` to the `<html className="…">` list.
The CSS variable in `globals.css` is already set up — once `--font-seasons`
is populated by next/font, every `font-seasons` Tailwind class
automatically picks it up across the app.

## Where it's used

The `font-seasons` family is reserved for **page-defining H1s only**:

- Homepage hero
- About page H1
- Collection page title
- Work page title
- Sign-in welcome line

`font-display` (Instrument Serif) continues to handle every other heading,
italic, and editorial flourish. Keep nav, body, buttons, and admin/creator
UI in `font-sans` and `font-mono` as before.

## Licensing reminder

The Seasons is a licensed font. Confirm the license covers self-hosted web
use before dropping files into a public folder. The repo's `.gitignore`
should keep these out of source control if your license disallows that.
