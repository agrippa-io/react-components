import type { Meta, StoryObj } from '@storybook/react-vite'

import { ExternalToolCard } from './ExternalToolCard'

const meta: Meta<typeof ExternalToolCard> = {
  title: 'Molecules/ExternalToolCard',
  component: ExternalToolCard,
  args: { name: 'Grafana', url: 'http://localhost:3001', description: 'Dashboards and alerts' },
}
export default meta

type Story = StoryObj<typeof ExternalToolCard>

export const Default: Story = {}
export const CustomNote: Story = { args: { note: 'Needs tilt up' } }
