import type { Meta, StoryObj } from '@storybook/react-vite'

import { CommandPalette } from './CommandPalette'

const commands = [
  { key: 'home', label: 'Go home', hint: 'g h' },
  { key: 'users', label: 'Open users', group: 'Admin', keywords: ['people'] },
  { key: 'billing', label: 'Open billing', group: 'Admin', disabled: true },
  { key: 'theme', label: 'Switch theme', group: 'View', hint: 't' },
]

const meta: Meta<typeof CommandPalette> = {
  title: 'Organisms/Generic/CommandPalette',
  component: CommandPalette,
  args: { open: true, commands, onClose: () => undefined, onSelect: () => undefined },
}
export default meta

type Story = StoryObj<typeof CommandPalette>

export const Default: Story = {}
export const Empty: Story = { args: { commands: [] } }
export const LongContent: Story = {
  args: {
    commands: Array.from({ length: 40 }, (_, i) => ({
      key: `c${i}`,
      label: `Command number ${i + 1} with a rather long descriptive label`,
      group: `Group ${Math.floor(i / 10) + 1}`,
    })),
  },
}
