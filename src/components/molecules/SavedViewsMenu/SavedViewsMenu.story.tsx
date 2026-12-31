import type { Meta, StoryObj } from '@storybook/react-vite'

import { SavedViewsMenu } from './SavedViewsMenu'

const meta: Meta<typeof SavedViewsMenu> = {
  title: 'Molecules/SavedViewsMenu',
  component: SavedViewsMenu,
  args: {
    views: [
      { id: '1', name: 'Mine' },
      { id: '2', name: 'Team' },
    ],
    activeId: '1',
    onApply: () => {},
    onSave: () => {},
    onDelete: () => {},
  },
}
export default meta

export const Default: StoryObj<typeof SavedViewsMenu> = {}
