import type { Meta, StoryObj } from '@storybook/react-vite'

import { Composer } from '../Composer'
import { ME, people } from '../../storybook/chat.fixtures'

const meta: Meta<typeof Composer> = {
  title: 'Components / molecules / Chat / Composer',
  component: Composer,
  args: {
    people,
    currentUserId: ME,
    onSend: () => undefined,
    onTyping: () => undefined,
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 640, paddingTop: 200 }}>
        <Story />
      </div>
    ),
  ],
}
export default meta

type Story = StoryObj<typeof Composer>

/** Enter sends, Shift+Enter adds a line. Type `@` to mention someone. */
export const Default: Story = {}

/** Ctrl/⌘+Enter sends; Enter adds a line. */
export const ModifierToSend: Story = { args: { sendOnEnter: false } }

/**
 * Every send fails after 400 ms. The input clears at once; the message stays
 * below it with Retry (same client message ID) and Edit.
 */
export const SendFails: Story = {
  args: {
    onSend: () =>
      new Promise((_, reject) => setTimeout(() => reject(new Error('You are offline')), 400)),
  },
}

/** A short limit, to show the counter and the over-limit state. */
export const NearTheLimit: Story = { args: { maxLength: 40 } }

export const Disabled: Story = {
  args: { disabled: true, placeholder: 'You can no longer post in this conversation' },
}
