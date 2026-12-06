import React, { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'

import { ConversationList } from '../ConversationList'
import { CONVERSATIONS, STORY_TIME } from './conversations.fixtures'

const meta: Meta<typeof ConversationList> = {
  title: 'Components / molecules / Chat / ConversationList',
  component: ConversationList,
  args: {
    conversations: CONVERSATIONS,
    timeOptions: STORY_TIME,
    onSelect: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ width: 360, border: '1px solid #e0e0e0', borderRadius: 8 }}>
        <Story />
      </div>
    ),
  ],
}
export default meta

type Story = StoryObj<typeof ConversationList>

/** Every row state: unread, a mention, muted, presence, sent by you, deleted, archived and empty. */
export const Default: Story = {}

export const Selected: Story = { args: { selectedId: 'release' } }

/** Click a row to open it: the selection follows. */
export const Interactive: Story = {
  render: (args) => {
    const [selected, setSelected] = useState<string | null>('direct')
    return (
      <ConversationList
        {...args}
        selectedId={selected}
        onSelect={(id, c) => {
          setSelected(id)
          args.onSelect?.(id, c)
        }}
      />
    )
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /^Release crew/ }))
    await expect(args.onSelect).toHaveBeenCalledWith('release', expect.anything())
    await expect(canvas.getByRole('button', { name: /^Release crew/ })).toHaveAttribute(
      'aria-current',
      'true',
    )
  },
}

/** Large counts cap at `99+`. */
export const ManyUnread: Story = {
  args: {
    conversations: CONVERSATIONS.slice(0, 3).map((c, i) => ({ ...c, unread: [140, 99, 1][i] })),
  },
}

export const WithMore: Story = { args: { hasMore: true, onLoadMore: fn() } }

export const LoadingMore: Story = { args: { hasMore: true, loadingMore: true, onLoadMore: fn() } }

export const Loading: Story = { args: { loading: true } }

export const Failed: Story = {
  args: { error: 'Conversations could not be loaded.', onRetry: fn() },
}

export const Empty: Story = {
  args: { conversations: [], emptyMessage: 'No conversations yet. Start one from the directory.' },
}
