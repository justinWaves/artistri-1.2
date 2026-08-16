import type { StorybookConfig } from '@storybook/react-vite';

/**
 * Storybook config — Vite framework, React 19, monorepo-friendly.
 *
 * Stories are picked up from:
 *   - `apps/storybook/stories/**` (BrandTokens MDX, gallery pages)
 *   - `packages/ui/src/**` (component-co-located stories)
 */
const config: StorybookConfig = {
  framework: { name: '@storybook/react-vite', options: {} },
  stories: [
    './stories/**/*.@(mdx|stories.@(ts|tsx))',
    '../../packages/ui/src/**/*.@(mdx|stories.@(ts|tsx))',
  ],
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-a11y',
    '@storybook/addon-interactions',
    '@storybook/addon-themes',
  ],
  core: { disableTelemetry: true },
  typescript: { reactDocgen: 'react-docgen-typescript' },
};

export default config;
