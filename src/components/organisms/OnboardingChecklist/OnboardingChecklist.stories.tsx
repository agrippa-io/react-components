import type { Meta, StoryObj } from '@storybook/react-vite'

import { OnboardingChecklist, type OnboardingChecklistItem } from './OnboardingChecklist'

const item = (key: string, title: string, done: boolean): OnboardingChecklistItem => ({
  key,
  title,
  done,
  hint: `Do the ${title.toLowerCase()} step`,
  doneText: 'Done 1 Jan',
  action: { label: 'Go', to: `/${key}` },
})

const items = [
  item('email_verified', 'Verify your email', true),
  item('runner_connected', 'Connect a runner', false),
  item('first_epic_created', 'Create your first epic', false),
]

const meta: Meta<typeof OnboardingChecklist> = {
  title: 'Organisms/Generic/OnboardingChecklist',
  component: OnboardingChecklist,
  args: { items },
}
export default meta

type Story = StoryObj<typeof OnboardingChecklist>

export const Default: Story = {}
export const Complete: Story = { args: { items: items.map((i) => ({ ...i, done: true })) } }
export const Loading: Story = { args: { status: 'loading' } }
export const Empty: Story = { args: { items: [] } }
export const Error: Story = { args: { status: 'error', onRetry: () => undefined } }
export const LongContent: Story = {
  args: {
    items: Array.from({ length: 12 }, (_, i) =>
      item(`k${i}`, `A long step title number ${i + 1} that goes on`, i < 4),
    ),
  },
}
