import {
  ALICE,
  CONVERSATION,
  FakeChatRealtime,
  FakeChatServer,
  ME,
  OTHER_CONVERSATION,
  deferred,
  flush,
  message,
  range,
} from '.'

describe('chat/testing', () => {
  describe('FakeChatServer', () => {
    it('pages history by the service rules: limit newest, before, since', async () => {
      const server = new FakeChatServer([
        ...range(1, 30),
        message(1, { messageId: 'other', conversationId: OTHER_CONVERSATION }),
      ])
      const latest = await server.listMessages(CONVERSATION, { limit: 10 })
      expect(latest.messages.map((m) => m.seq)).toEqual(range(21, 30).map((m) => m.seq))
      expect(latest.more).toBe(true)

      const older = await server.listMessages(CONVERSATION, { before: 5 })
      expect(older.messages.map((m) => m.seq)).toEqual([1, 2, 3, 4])
      expect(older.more).toBe(false)

      server.sinceLimit = 3
      const since = await server.listMessages(CONVERSATION, { since: 25 })
      expect(since.messages.map((m) => m.seq)).toEqual([26, 27, 28])
      expect(since.more).toBe(true)
      expect(server.queries).toEqual([{ limit: 10 }, { before: 5 }, { since: 25 }])
    })

    it('stores sends with the next seq, once per client message id', async () => {
      const server = new FakeChatServer(range(1, 2))
      const body = { clientMessageId: 'c-1', body: 'Hi', mentions: [] }
      const first = await server.sendMessage(CONVERSATION, body)
      const again = await server.sendMessage(CONVERSATION, body)
      expect(first).toMatchObject({ seq: 3, authorId: ME, body: 'Hi' })
      expect(again).toBe(first)
      expect(server.lastSeq).toBe(3)
      expect(server.sends).toHaveLength(2)
    })

    it('stores sends as the given user', async () => {
      const server = new FakeChatServer([], { userId: 'u-me' })
      const sent = await server.sendMessage(CONVERSATION, {
        clientMessageId: 'c-1',
        body: 'Hi',
        mentions: [],
      })
      expect(sent.authorId).toBe('u-me')
      expect(server.store().authorId).toBe(ALICE)
    })

    it('fails the next calls with the queued errors', async () => {
      const server = new FakeChatServer(range(1, 1))
      server.listFailures.push(new Error('list down'))
      server.sendFailures.push(new Error('send down'))
      await expect(server.listMessages(CONVERSATION, {})).rejects.toThrow('list down')
      await expect(
        server.sendMessage(CONVERSATION, { clientMessageId: 'c', body: 'x', mentions: [] }),
      ).rejects.toThrow('send down')
      await expect(server.listMessages(CONVERSATION, {})).resolves.toMatchObject({ more: false })
    })

    it('holds list answers until released', async () => {
      const server = new FakeChatServer(range(1, 2))
      server.holdLists = true
      server.listFailures.push(new Error('held failure'))
      let settled = false
      const failing = server.listMessages(CONVERSATION, {}).catch((err: Error) => err.message)
      const ok = server.listMessages(CONVERSATION, {}).then((page) => {
        settled = true
        return page.messages.length
      })
      await flush()
      expect(settled).toBe(false)
      server.release()
      await expect(failing).resolves.toBe('held failure')
      await expect(ok).resolves.toBe(2)
    })
  })

  describe('FakeChatRealtime', () => {
    it('delivers chat events, truncations and state changes until unsubscribed', async () => {
      const realtime = new FakeChatRealtime()
      const events: Array<{ type: string; topic?: string }> = []
      const truncated: Array<string | null> = []
      const states: string[] = []
      const offEvents = realtime.on('chat.*', ({ type, topic }) => events.push({ type, topic }))
      const offTruncated = realtime.onTruncated(({ topic }) => truncated.push(topic))
      const offState = realtime.onStateChange((state) => states.push(state))

      const subscription = await realtime.subscribe('chat.conversation.x')
      subscription.unsubscribe()
      expect(realtime.subscribed).toEqual(['chat.conversation.x'])
      expect(realtime.unsubscribed).toEqual(['chat.conversation.x'])

      realtime.created(message(1), message(1, { conversationId: OTHER_CONVERSATION }))
      realtime.emit('chat.typing', {})
      realtime.truncate()
      realtime.truncate(null)
      realtime.setState('reconnecting')
      expect(events).toEqual([
        { type: 'chat.message.created', topic: `chat.conversation.${CONVERSATION}` },
        { type: 'chat.message.created', topic: `chat.conversation.${OTHER_CONVERSATION}` },
        { type: 'chat.typing', topic: `chat.conversation.${CONVERSATION}` },
      ])
      expect(truncated).toEqual([`chat.conversation.${CONVERSATION}`, null])
      expect(states).toEqual(['reconnecting'])

      offEvents()
      offTruncated()
      offState()
      realtime.created(message(2))
      realtime.truncate()
      realtime.setState('open')
      expect(events).toHaveLength(3)
      expect(truncated).toHaveLength(2)
      expect(states).toHaveLength(1)
    })

    it('refuses subscriptions while `refuse` is set', async () => {
      const realtime = new FakeChatRealtime()
      realtime.refuse = new Error('forbidden')
      await expect(realtime.subscribe('chat.conversation.x')).rejects.toThrow('forbidden')
    })
  })

  it('deferred settles from outside', async () => {
    const ok = deferred<number>()
    const bad = deferred<number>()
    ok.resolve(1)
    bad.reject(new Error('no'))
    await expect(ok.promise).resolves.toBe(1)
    await expect(bad.promise).rejects.toThrow('no')
  })
})
