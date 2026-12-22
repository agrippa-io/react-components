import React, { StrictMode } from 'react'
import { act, renderHook } from '@testing-library/react'

import { useChat, type UseChatOptions } from './useChat'
import * as chat from '.'
import * as library from '../../index'
import {
  CONVERSATION,
  FakeChatServer,
  FakeChatRealtime,
  ME,
  OTHER_CONVERSATION,
  flush,
  message,
  range,
} from './testing/fakes'

const settle = () => act(() => flush(20))

describe('useChat', () => {
  const setup = (over: Partial<UseChatOptions> = {}) => {
    const server = new FakeChatServer([
      ...range(1, 5),
      message(1, { conversationId: OTHER_CONVERSATION, messageId: 'o-1', body: 'elsewhere' }),
    ])
    const realtime = new FakeChatRealtime()
    const props: UseChatOptions = {
      conversationId: CONVERSATION,
      userId: ME,
      api: server,
      realtime,
      ...over,
    }
    const view = renderHook((p: UseChatOptions) => useChat(p), {
      initialProps: props,
      wrapper: ({ children }) => <StrictMode>{children}</StrictMode>,
    })
    return { server, realtime, props, ...view }
  }

  it('loads, orders live messages and fills gaps', async () => {
    const { result, server, realtime } = setup()
    expect(result.current.status).toBe('loading')
    await settle()
    expect(result.current).toMatchObject({
      status: 'ready',
      live: true,
      lastSeq: 5,
      hasOlder: false,
    })
    server.store()
    const m7 = server.store()
    act(() => realtime.created(m7))
    await settle()
    expect(result.current.items.map((i) => i.seq)).toEqual([1, 2, 3, 4, 5, 6, 7])
    // StrictMode mounted twice: one live listener is left.
    expect(realtime.handlers.size).toBe(1)
  })

  it('reports the connection, and is not live during a drop', async () => {
    const { result, realtime } = setup()
    await settle()
    expect(result.current).toMatchObject({ live: true, reconnecting: false })
    act(() => realtime.setState('reconnecting'))
    expect(result.current).toMatchObject({
      live: false,
      reconnecting: true,
      connection: 'reconnecting',
    })
    act(() => realtime.setState('open'))
    await settle()
    expect(result.current).toMatchObject({ live: true, reconnecting: false, connection: 'open' })
  })

  it('sends optimistically through the returned actions', async () => {
    const { result, server } = setup()
    await settle()
    server.sendFailures.push(new Error('offline'))
    let id = ''
    act(() => {
      id = result.current.send('hello')
    })
    expect(result.current.items.at(-1)).toMatchObject({ status: 'pending', body: 'hello' })
    await settle()
    expect(result.current.items.at(-1)).toMatchObject({ status: 'failed', error: 'offline' })
    act(() => result.current.retry(id))
    await settle()
    expect(result.current.items.at(-1)).toMatchObject({ status: 'sent', seq: 6 })
    act(() => {
      server.sendFailures.push(new Error('x'))
      id = result.current.send('drop me')
    })
    await settle()
    act(() => result.current.discard(id))
    expect(result.current.items).toHaveLength(6)
    await act(() => result.current.loadOlder())
    await act(() => result.current.resync())
    expect(result.current.syncError).toBeNull()
  })

  it('starts afresh on another conversation and lets go of the old topic', async () => {
    const { result, realtime, props, rerender } = setup()
    await settle()
    rerender({ ...props, conversationId: OTHER_CONVERSATION })
    expect(result.current).toMatchObject({
      conversationId: OTHER_CONVERSATION,
      status: 'loading',
      items: [],
    })
    await settle()
    expect(result.current.items.map((i) => i.body)).toEqual(['elsewhere'])
    expect(realtime.unsubscribed).toContain(`chat.conversation.${CONVERSATION}`)
    expect(realtime.subscribed.at(-1)).toBe(`chat.conversation.${OTHER_CONVERSATION}`)
  })

  it('keeps the same result object while nothing changes', async () => {
    const { result, rerender, props } = setup()
    await settle()
    const first = result.current
    rerender({ ...props })
    expect(result.current).toBe(first)
  })
})

describe('exports', () => {
  it('exports the hook, the controller and the timeline steps from the chat entry and the library', () => {
    expect(chat.useChat).toBe(useChat)
    expect(typeof chat.createChatController).toBe('function')
    expect(typeof chat.chatTimeline.upsertMessages).toBe('function')
    expect(chat.CHAT_DEFAULT_PAGE_SIZE).toBe(50)
    expect(library.useChat).toBe(useChat)
    expect(library.chatConversationTopic('x')).toBe('chat.conversation.x')
  })
})
