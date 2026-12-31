import type { Meta, StoryObj } from '@storybook/react-vite'

import { ThemeModeToggle } from './ThemeModeToggle'

const meta: Meta<typeof ThemeModeToggle> = {
  title: 'Molecules/ThemeModeToggle',
  component: ThemeModeToggle,
  args: { mode: 'light', onChange: () => {} },
}
export default meta

export const Default: StoryObj<typeof ThemeModeToggle> = {}
