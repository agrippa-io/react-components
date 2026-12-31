import type { Meta, StoryObj } from '@storybook/react-vite'

import { ExpandButton } from './ExpandButton'

const meta: Meta<typeof ExpandButton> = {
  title: 'Molecules/ExpandButton',
  component: ExpandButton,
  args: { expanded: false, onToggle: () => {} },
}
export default meta

export const Default: StoryObj<typeof ExpandButton> = {}
