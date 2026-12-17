import React, { useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box, Paper } from '@mui/material'

import { MessageList } from '../MessageList'
import { Composer, type ComposerDraft } from '../../Composer'
import type { ChatMessageView } from '../../chat.types'
import { ME, conversation, makeMessages, people } from '../../storybook/chat.fixtures'

const NOW = new Date('2026-12-06T16:00:00Z')

const meta: Meta<typeof MessageList> = {
  title: 'Components / molecules / Chat / MessageList',
  component: MessageList,
  args: {
    people,
    currentUserId: ME,
    now: NOW,
    timeZone: 'UTC',
    height: 520,
    onRetry: () => undefined,
    onDiscard: () => undefined,
  },
  decorators: [
    (Story) => (
      <Paper variant="outlined" sx={{ maxWidth: 640 }}>
        <Story />
      </Paper>
    ),
  ],
}
export default meta

type Story = StoryObj<typeof MessageList>

/** Day separators, a grouped run, edited and deleted messages, mentions, a pending and a failed send. */
export const Conversation: Story = { args: { messages: conversation } }

/** The viewer has read up to seq 3: a `New messages` line goes above seq 4. */
export const Unread: Story = { args: { messages: conversation, lastReadSeq: 3 } }

/** Other members' read positions under the last message each has read. */
export const ReadMarkers: Story = {
  args: {
    messages: conversation.filter((m) => m.status === undefined),
    readPositions: [
      { userId: 'u-grace', lastReadSeq: 2 },
      { userId: 'u-alan', lastReadSeq: 5 },
      { userId: 'u-katherine', lastReadSeq: 5 },
    ],
  },
}

/** Ten thousand messages: only the rows in view (plus the overscan) are in the DOM. */
export const LongHistory: Story = {
  args: { messages: makeMessages({ count: 10000, days: 60 }) },
}

const PAGE = 40
const TOTAL = 400
const ALL = makeMessages({ count: TOTAL, days: 20 })

const LoadOlderDemo = (args: React.ComponentProps<typeof MessageList>) => {
  const [loaded, setLoaded] = useState(PAGE)
  const [loading, setLoading] = useState(false)
  const onLoadOlder = () => {
    setLoading(true)
    setTimeout(() => {
      setLoaded((n) => Math.min(TOTAL, n + PAGE))
      setLoading(false)
    }, 600)
  }
  return (
    <MessageList
      {...args}
      messages={ALL.slice(TOTAL - loaded)}
      hasOlder={loaded < TOTAL}
      loadingOlder={loading}
      onLoadOlder={onLoadOlder}
    />
  )
}

/** Scroll up to load older pages of 40, with a delay; the viewport stays where it was. */
export const LoadOlderOnScroll: Story = { render: (args) => <LoadOlderDemo {...args} /> }

export const Loading: Story = { args: { messages: [], loading: true } }

export const Empty: Story = { args: { messages: [] } }

const WithComposerDemo = (args: React.ComponentProps<typeof MessageList>) => {
  const [messages, setMessages] = useState<ChatMessageView[]>(conversation.slice(0, 5))
  const [attempts, setAttempts] = useState(0)
  const deliver = (clientMessageId: string, fail: boolean) =>
    setTimeout(() => {
      setMessages((list) => {
        const lastSeq = Math.max(0, ...list.map((m) => m.seq ?? 0))
        return list.map((m) =>
          m.clientMessageId !== clientMessageId
            ? m
            : fail
              ? { ...m, status: 'failed', error: 'Not sent' }
              : { ...m, status: 'sent', seq: lastSeq + 1, messageId: `m-${clientMessageId}` },
        )
      })
    }, 500)
  const onSend = (draft: ComposerDraft) => {
    const attempt = attempts + 1
    setAttempts(attempt)
    setMessages((list) => [
      ...list,
      {
        ...draft,
        authorId: ME,
        createdAt: new Date().toISOString(),
        status: 'pending',
      },
    ])
    deliver(draft.clientMessageId, attempt % 3 === 0)
  }
  const onRetry = (message: ChatMessageView) => {
    setMessages((list) =>
      list.map((m) =>
        m.clientMessageId === message.clientMessageId ? { ...m, status: 'pending' } : m,
      ),
    )
    deliver(message.clientMessageId, false)
  }
  const onDiscard = (message: ChatMessageView) =>
    setMessages((list) => list.filter((m) => m.clientMessageId !== message.clientMessageId))
  return (
    <Box>
      <MessageList
        {...args}
        now={undefined}
        messages={messages}
        onRetry={onRetry}
        onDiscard={onDiscard}
      />
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Composer people={people} currentUserId={ME} onSend={onSend} showFailed={false} />
      </Box>
    </Box>
  )
}

/**
 * The list and the composer together, with an optimistic send: a message shows
 * as pending, then sent after 500 ms. Every third send fails; Retry resends it
 * with the same client message ID.
 */
export const WithComposer: Story = { render: (args) => <WithComposerDemo {...args} /> }

const WithActionsDemo = (args: React.ComponentProps<typeof MessageList>) => {
  const [messages, setMessages] = useState<ChatMessageView[]>(conversation)
  const calls = useRef(0)
  // Every third action fails, to show how an error keeps the editor or dialog open.
  const act = async () => {
    calls.current += 1
    const n = calls.current
    await new Promise((resolve) => setTimeout(resolve, 400))
    if (n % 3 === 0) throw new Error('The service did not answer. Try again.')
  }
  const update = (seq: number | undefined, change: Partial<ChatMessageView>) =>
    setMessages((all) => all.map((m) => (m.seq === seq ? { ...m, ...change } : m)))
  return (
    <MessageList
      {...args}
      messages={messages}
      onEdit={async (message, edit) => {
        await act()
        update(message.seq, { ...edit, editedAt: new Date().toISOString() })
      }}
      onDelete={async (message) => {
        await act()
        update(message.seq, { body: '', mentions: [], deletedAt: new Date().toISOString() })
      }}
      onReport={act}
    />
  )
}

/** Edit and Delete on your messages, Report on others' (followups-3 chat-1-38). */
export const WithActions: Story = { render: (args) => <WithActionsDemo {...args} /> }

/** A conversation admin can delete anyone's message. */
export const WithActionsAsModerator: Story = {
  render: (args) => <WithActionsDemo {...args} canModerate />,
}
