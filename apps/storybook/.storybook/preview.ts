import type { Preview } from '@storybook/react';
import { withThemeByClassName } from '@storybook/addon-themes';

import '../styles/storybook.css';

/**
 * Global Storybook preview config.
 *
 * Theme switching mirrors the production app: `next-themes` uses
 * `class="dark"` on `<html>`. The `withThemeByClassName` decorator
 * applies the same class so component stories render identically
 * in both contexts.
 */
const preview: Preview = {
  parameters: {
    layout: 'centered',
    controls: {
      expanded: true,
      matchers: {
        color: /(background|color|foreground|fill|accent)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: 'paper',
      values: [
        { name: 'paper', value: 'hsl(40 50% 98%)' },
        { name: 'canvas', value: 'hsl(34 25% 93%)' },
        { name: 'night', value: 'hsl(263 14% 9%)' },
      ],
    },
    a11y: { config: { rules: [] } },
  },

  decorators: [
    withThemeByClassName({
      themes: { light: '', dark: 'dark' },
      defaultTheme: 'light',
    }),
  ],
};

export default preview;
