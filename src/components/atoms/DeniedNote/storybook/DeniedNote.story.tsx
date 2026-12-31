import type { Meta, StoryObj } from '@storybook/react-vite'

import { DeniedNote } from '../DeniedNote'

const meta: Meta<typeof DeniedNote> = {
  title: 'Atoms/DeniedNote',
  component: DeniedNote,
  args: { reason: 'You need the runs:write capability to start a run.' },
}
export default meta

type Story = StoryObj<typeof DeniedNote>

export const Default: Story = {}
export const Checking: Story = { args: { reason: 'Checking your access…' } }
