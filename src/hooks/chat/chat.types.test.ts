// The hook's shapes against the published contract and realtime client: the
// fakes answer what the schemas accept, a `RealtimeClient` fits the realtime
// source as it is, and the topic and type names match the contract's.
import {
  CHAT_REALTIME_TYPES,
  chatMessage,
  chatMessageDeleted,
  conversationTopic,
  type ChatMessage,
  type ChatMessageDeleted,
} from '@agrippa-io/platform-contracts/chat'
import type { RealtimeClient, RealtimeMessage } from '@agrippa-io/realtime-client'
import { describe, expect, expectTypeOf, it } from 'vitest'
import type {
  ChatApiMessage,
  ChatApiMessageDeleted,
  ChatRealtimeMessage,
  ChatRealtimeSource,
} from './chat.types'
import { chatConversationTopic, createChatController } from './chatController'
import { CONVERSATION, FakeChatRealtime, FakeChatServer, flush, message } from './testing/fakes'

// The fakes use short readable ids; the contract wants UUIDs.
const IDS = {
  messageId: 'a0000000-0000-4000-8000-000000000001',
  organizationId: 'b0000000-0000-4000-8000-000000000001',
  authorId: 'd0000000-0000-4000-8000-000000000001',
}

describe('chat types', () => {
  it('a stored message is the contract message', () => {
    expectTypeOf<ChatApiMessage>().toEqualTypeOf<ChatMessage>()
    const stored = message(1, IDS)
    expect(chatMessage.parse(stored)).toEqual(stored)
    const edited = message(2, { ...IDS, editedAt: '2026-01-01T00:00:00.000Z' })
    expect(chatMessage.parse(edited)).toEqual(edited)
  })

  it('a contract delete is a delete the hook applies', () => {
    expectTypeOf<ChatMessageDeleted>().toMatchTypeOf<ChatApiMessageDeleted>()
    const deleted = chatMessageDeleted.parse({
      messageId: IDS.messageId,
      conversationId: CONVERSATION,
      organizationId: IDS.organizationId,
      seq: 1,
      deletedAt: '2026-01-01T00:00:00.000Z',
      deletedBy: IDS.authorId,
    })
    expectTypeOf(deleted).toMatchTypeOf<ChatApiMessageDeleted>()
  })

  it('a realtime client is a realtime source, and its messages are the hook messages', () => {
    expectTypeOf<RealtimeClient>().toMatchTypeOf<ChatRealtimeSource>()
    expectTypeOf<RealtimeMessage>().toMatchTypeOf<ChatRealtimeMessage>()
    expectTypeOf<FakeChatRealtime>().toMatchTypeOf<ChatRealtimeSource>()
  })

  it('topics are the contract conversation topics', () => {
    expect(chatConversationTopic(CONVERSATION)).toBe(conversationTopic(CONVERSATION))
  })

  it('reads the contract message types', async () => {
    const server = new FakeChatServer([message(1)])
    const realtime = new FakeChatRealtime()
    const controller = createChatController({
      conversationId: CONVERSATION,
      userId: 'u-me',
      api: server,
      realtime,
    })
    controller.start()
    await flush()
    realtime.emit(CHAT_REALTIME_TYPES.messageCreated, message(2))
    realtime.emit(
      CHAT_REALTIME_TYPES.messageUpdated,
      message(2, { body: 'edited', editedAt: '2026-01-02T00:00:00.000Z' }),
    )
    realtime.emit(CHAT_REALTIME_TYPES.messageDeleted, {
      messageId: 'm-1',
      conversationId: CONVERSATION,
      organizationId: 'org-1',
      seq: 1,
      deletedAt: '2026-01-01T00:00:00.000Z',
      deletedBy: 'u-1',
    } satisfies ChatMessageDeleted)
    const items = controller.getSnapshot().items
    expect(items.map((item) => [item.seq, item.body, item.deletedAt])).toEqual([
      [1, '', '2026-01-01T00:00:00.000Z'],
      [2, 'edited', null],
    ])
    controller.stop()
  })
})
