import React, { useMemo, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'

import { useChat } from '../useChat'
import {
  CONVERSATION,
  FakeChatServer,
  FakeChatRealtime,
  ME,
  message,
  range,
} from '../testing/fakes'

/**
 * `useChat` is headless: this harness renders its `items` as a plain list and
 * scripts the service and the realtime stream with buttons, so each behaviour
 * can be watched: out-of-order arrival, a gap filled from history, a truncated
 * resume, optimistic sends that fail and are retried.
 */
const UseChatHarness = ({ initial = 25 }: { initial?: number }) => {
  const server = useMemo(() => new FakeChatServer(range(1, initial)), [initial])
  const realtime = useMemo(() => new FakeChatRealtime(), [])
  const chat = useChat({
    conversationId: CONVERSATION,
    userId: ME,
    api: server,
    realtime,
    pageSize: 10,
  })
  const [draft, setDraft] = useState('Hello!')
  const [failNext, setFailNext] = useState(false)

  const outOfOrder = () => {
    const [a, b, c] = [server.store(), server.store(), server.store()]
    realtime.created(c, a, b)
  }
  const gap = () => {
    server.store()
    server.store()
    realtime.created(server.store())
  }
  const truncated = () => {
    server.store()
    server.store()
    realtime.truncate()
  }
  const edit = () => {
    const last = server.messages[server.messages.length - 1]
    realtime.emit(
      'chat.message.updated',
      message(last.seq, {
        ...last,
        body: `${last.body} (edited)`,
        editedAt: new Date().toISOString(),
      }),
    )
  }
  const send = () => {
    if (failNext) server.sendFailures.push(new Error('Network request failed'))
    chat.send(draft)
  }

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: 520 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button
          onClick={() => void chat.loadOlder()}
          disabled={!chat.hasOlder || chat.loadingOlder}
        >
          Load older
        </button>
        <button onClick={outOfOrder}>3 arrive out of order</button>
        <button onClick={gap}>Arrive past a gap</button>
        <button onClick={truncated}>Truncated resume</button>
        <button onClick={edit}>Edit newest</button>
      </div>
      <p data-testid="state">
        {chat.status} · {chat.live ? 'live' : chat.reconnecting ? 'reconnecting' : 'not live'} ·{' '}
        {chat.syncing ? 'syncing' : 'in sync'} · last seq {chat.lastSeq ?? '–'}
      </p>
      <ol aria-label="Messages" style={{ paddingLeft: 0, listStyle: 'none' }}>
        {chat.items.map((item) => (
          <li
            key={item.key}
            data-status={item.status}
            style={{
              opacity: item.status === 'pending' ? 0.6 : 1,
              color: item.status === 'failed' ? '#b00020' : undefined,
            }}
          >
            <code>{item.seq ?? '…'}</code> {item.authorId === ME ? 'me' : 'alice'}:{' '}
            {item.deletedAt ? <em>deleted</em> : item.body}
            {item.status === 'failed' && (
              <>
                {' '}
                ({item.error}){' '}
                <button onClick={() => chat.retry(item.clientMessageId)}>Retry</button>
                <button onClick={() => chat.discard(item.clientMessageId)}>Discard</button>
              </>
            )}
          </li>
        ))}
      </ol>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input aria-label="Message" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <label>
          <input
            type="checkbox"
            checked={failNext}
            onChange={(e) => setFailNext(e.target.checked)}
          />{' '}
          fail next send
        </label>
        <button onClick={send}>Send</button>
      </div>
    </div>
  )
}

const meta: Meta<typeof UseChatHarness> = {
  title: 'Hooks / useChat',
  component: UseChatHarness,
}
export default meta

type Story = StoryObj<typeof UseChatHarness>

export const Playground: Story = {}

export const EmptyConversation: Story = { args: { initial: 0 } }

export const GapFilledFromHistory: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await canvas.findByText(/ready · live/)
    await userEvent.click(canvas.getByRole('button', { name: 'Arrive past a gap' }))
    await expect(await canvas.findByText(/last seq 28/)).toBeInTheDocument()
    const seqs = canvas.getAllByRole('listitem').map((li) => li.querySelector('code')?.textContent)
    await expect(seqs.slice(-3)).toEqual(['26', '27', '28'])
  },
}

export const FailedSendRetried: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await canvas.findByText(/ready · live/)
    await userEvent.click(canvas.getByLabelText(/fail next send/))
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await userEvent.click(await canvas.findByRole('button', { name: 'Retry' }))
    await expect(await canvas.findByText(/last seq 26/)).toBeInTheDocument()
  },
}
