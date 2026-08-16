import type { Meta, StoryObj } from '@storybook/react';

import { AccountTypeCard } from './AccountTypeCard';

const meta: Meta<typeof AccountTypeCard> = {
  title: 'Domain/AccountTypeCard',
  component: AccountTypeCard,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof AccountTypeCard>;

/**
 * All four canonical account types in one stack — the canonical
 * landing-page promises from `docs/ACCOUNT_TYPES.md`. Keep this
 * story in sync with the gateway and the docs table.
 */
export const AllTypes: Story = {
  render: () => (
    <div className="grid w-full max-w-xl gap-3">
      <AccountTypeCard
        type="collector"
        eyebrow="For collectors"
        title="Collect original work."
        description="Save music, art, books, objects, and experiences with the maker's story attached."
      />
      <AccountTypeCard
        type="creator"
        eyebrow="For creators"
        title="Release your work."
        description="Build Journeys around songs, objects, films, books, and editions."
      />
      <AccountTypeCard
        type="curator"
        eyebrow="For curators"
        title="Shape taste."
        description="Create collections, scenes, essays, playlists, and cultural context."
      />
      <AccountTypeCard
        type="venue"
        eyebrow="For venues"
        title="Host culture."
        description="Program events, residencies, dinners, drops, and performances."
      />
    </div>
  ),
};

/**
 * The compact 2x2 layout used on the desktop brand panel. Each
 * card sits at half-column width — descriptions stay short enough
 * to wrap cleanly inside a ~240px column on `lg`.
 */
export const TwoByTwoGrid: Story = {
  render: () => (
    <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-2">
      <AccountTypeCard
        type="collector"
        eyebrow="For collectors"
        title="Collect original work."
        description="Save music, art, books, objects, and experiences."
      />
      <AccountTypeCard
        type="creator"
        eyebrow="For creators"
        title="Release your work."
        description="Build Journeys around songs, objects, films, and editions."
      />
      <AccountTypeCard
        type="curator"
        eyebrow="For curators"
        title="Shape taste."
        description="Build collections, scenes, essays, and cultural context."
      />
      <AccountTypeCard
        type="venue"
        eyebrow="For venues"
        title="Host culture."
        description="Program events, residencies, drops, and performances."
      />
    </div>
  ),
};
