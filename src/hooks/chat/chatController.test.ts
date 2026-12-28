import { CHAT_PRODUCER, REALTIME_PRODUCER } from './chat.types'
import {
  chatConversationTopic,
  createChatController,
  randomClientMessageId,
  type ChatControllerOptions,
} from './chatController'
import {
  ALICE,
  CONVERSATION,
  FakeChatServer,
  FakeChatRealtime,
  ME,
  OTHER_CONVERSATION,
  flush,
  message,
  range,
} from './testing/fakes'

const TOPIC = chatConversationTopic(CONVERSATION)

const setup = (initial = range(1, 5), over: Partial<ChatControllerOptions> = {}) => {
  const server = new FakeChatServer(initial)
  const realtime = new FakeChatRealtime()
  let id = 0
  const controller = createChatController({
    conversationId: CONVERSATION,
    userId: ME,
    api: server,
    realtime,
    pageSize: 10,
    generateId: () => `client-me-${++id}`,
    now: () => new Date('2026-12-06T12:00:00.000Z'),
    ...over,
  })
  const seqs = () => controller.getSnapshot().items.map((i) => i.seq ?? null)
  return { server, realtime, controller, seqs }
}

describe('createChatController', () => {
  it('builds the topic of a conversation', () => {
    expect(TOPIC).toBe(`chat.conversation.${CONVERSATION}`)
  })

  it('subscribes to the topic and loads the newest page', async () => {
    const { server, realtime, controller, seqs } = setup(range(1, 25))
    const listener = vi.fn()
    const off = controller.subscribe(listener)
    expect(controller.getSnapshot()).toMatchObject({ status: 'loading', items: [], live: false })
    controller.start()
    await flush()
    expect(realtime.subscribed).toEqual([TOPIC])
    expect(server.queries[0]).toEqual({ limit: 10 })
    expect(seqs()).toEqual(range(16, 25).map((m) => m.seq))
    expect(controller.getSnapshot()).toMatchObject({
      status: 'ready',
      hasOlder: true,
      live: true,
      lastSeq: 25,
      conversationId: CONVERSATION,
    })
    expect(listener).toHaveBeenCalled()
    off()
    listener.mockClear()
    controller.stop()
    expect(realtime.unsubscribed).toEqual([TOPIC])
    expect(realtime.handlers.size).toBe(0)
    expect(listener).not.toHaveBeenCalled()
  })

  it('pages older history until there is none', async () => {
    const { server, controller, seqs } = setup(range(1, 25))
    controller.start()
    await flush()
    const loading = controller.loadOlder()
    expect(controller.getSnapshot().loadingOlder).toBe(true)
    await loading
    expect(server.queries[1]).toEqual({ before: 16, limit: 10 })
    await controller.loadOlder()
    expect(seqs()).toEqual(range(1, 25).map((m) => m.seq))
    expect(controller.getSnapshot()).toMatchObject({ hasOlder: false, loadingOlder: false })
    await controller.loadOlder()
    expect(server.queries).toHaveLength(3)
  })

  it('reports a failed older page and keeps what it has', async () => {
    const { server, controller } = setup(range(1, 25))
    controller.start()
    await flush()
    server.listFailures.push(new Error('boom'))
    await controller.loadOlder()
    expect(controller.getSnapshot()).toMatchObject({ hasOlder: true, loadingOlder: false })
    expect(controller.getSnapshot().olderError?.message).toBe('boom')
  })

  it('orders live messages by seq when they arrive out of order', async () => {
    const { server, realtime, controller, seqs } = setup()
    controller.start()
    await flush()
    const [m6, m7, m8] = [server.store(), server.store(), server.store()]
    realtime.created(m8, m6, m7)
    await flush()
    expect(seqs()).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })

  it('dedupes a message delivered twice (live and history)', async () => {
    const { server, realtime, controller, seqs } = setup()
    controller.start()
    await flush()
    const m6 = server.store()
    realtime.created(m6, m6)
    await flush()
    expect(seqs()).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('fills a gap from history when a message arrives past a hole', async () => {
    const { server, realtime, controller, seqs } = setup()
    controller.start()
    await flush()
    server.store()
    server.store()
    const m8 = server.store()
    realtime.created(m8)
    await flush()
    expect(server.queries.at(-1)).toEqual({ since: 5 })
    expect(seqs()).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(controller.getSnapshot()).toMatchObject({ syncing: false, syncError: null })
  })

  it('keeps paging a catch-up while the service says there is more', async () => {
    const { server, realtime, controller, seqs } = setup()
    server.sinceLimit = 2
    controller.start()
    await flush()
    for (let i = 0; i < 5; i++) server.store()
    realtime.created(server.store())
    await flush(30)
    expect(server.queries.slice(1)).toEqual([{ since: 5 }, { since: 7 }, { since: 9 }])
    expect(seqs()).toEqual(range(1, 11).map((m) => m.seq))
  })

  it('accepts a hole the service cannot fill instead of asking forever', async () => {
    const { server, realtime, controller, seqs } = setup()
    controller.start()
    await flush()
    realtime.created(message(9)) // the service never stored 6–8
    await flush(20)
    expect(server.queries.filter((q) => q.since !== undefined)).toHaveLength(1)
    expect(seqs()).toEqual([1, 2, 3, 4, 5, 9])
    realtime.created(message(10))
    await flush(20)
    expect(server.queries.filter((q) => q.since !== undefined)).toHaveLength(1)
  })

  it('catches up again for a hole that opens while a catch-up is in flight', async () => {
    const { server, realtime, controller, seqs } = setup()
    controller.start()
    await flush()
    server.store()
    const m7 = server.store()
    server.holdLists = true
    realtime.created(m7)
    await flush()
    expect(controller.getSnapshot().syncing).toBe(true)
    server.holdLists = false
    server.release() // answers with 6 and 7 only
    server.store()
    const m9 = server.store()
    realtime.created(m9) // lands while the first catch-up is still in flight
    expect(controller.getSnapshot().syncing).toBe(true)
    await flush(30)
    expect(server.queries.slice(1)).toEqual([{ since: 5 }, { since: 7 }])
    expect(seqs()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
  })

  it('reports a failed catch-up and tries again on the next trigger or resync', async () => {
    const { server, realtime, controller, seqs } = setup()
    controller.start()
    await flush()
    server.store()
    const m7 = server.store()
    server.listFailures.push(new Error('unavailable'))
    realtime.created(m7)
    await flush()
    expect(controller.getSnapshot().syncError?.message).toBe('unavailable')
    expect(seqs()).toEqual([1, 2, 3, 4, 5, 7])
    await controller.resync()
    expect(seqs()).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(controller.getSnapshot().syncError).toBeNull()
  })

  it('fills from history when the resume was truncated', async () => {
    const { server, realtime, controller, seqs } = setup()
    controller.start()
    await flush()
    server.store()
    server.store()
    realtime.truncate(`chat.conversation.${OTHER_CONVERSATION}`)
    await flush()
    expect(seqs()).toEqual([1, 2, 3, 4, 5])
    realtime.truncate()
    await flush()
    expect(seqs()).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('catches up when the connection comes back, unless told not to', async () => {
    const { server, realtime, controller, seqs } = setup()
    controller.start()
    await flush()
    server.store()
    realtime.setState('reconnecting')
    realtime.setState('open')
    await flush()
    expect(seqs()).toEqual([1, 2, 3, 4, 5, 6])
    realtime.setState('open')
    await flush()
    expect(server.queries).toHaveLength(2)

    const quiet = setup(range(1, 5), { catchUpOnReconnect: false })
    quiet.controller.start()
    await flush()
    quiet.server.store()
    quiet.realtime.setState('paused')
    quiet.realtime.setState('open')
    await flush()
    expect(quiet.seqs()).toEqual([1, 2, 3, 4, 5])
  })

  it('is not live while the connection is away, and says when it is reconnecting', async () => {
    const { realtime, controller } = setup()
    realtime.state = 'open'
    controller.start()
    await flush()
    expect(controller.getSnapshot()).toMatchObject({
      live: true,
      connection: 'open',
      reconnecting: false,
    })

    realtime.setState('reconnecting')
    expect(controller.getSnapshot()).toMatchObject({
      live: false,
      connection: 'reconnecting',
      reconnecting: true,
    })
    realtime.setState('connecting')
    expect(controller.getSnapshot()).toMatchObject({
      live: false,
      connection: 'connecting',
      reconnecting: true,
    })
    realtime.setState('open')
    await flush()
    expect(controller.getSnapshot()).toMatchObject({
      live: true,
      connection: 'open',
      reconnecting: false,
    })

    realtime.setState('paused')
    expect(controller.getSnapshot()).toMatchObject({
      live: false,
      connection: 'paused',
      reconnecting: false,
    })
    realtime.setState('closed')
    expect(controller.getSnapshot()).toMatchObject({
      live: false,
      connection: 'closed',
      reconnecting: false,
    })

    // A restart reads the source's state afresh.
    controller.start()
    expect(controller.getSnapshot()).toMatchObject({ connection: 'closed', live: false })
  })

  it('a first connect is not a reconnect; a source with no state counts as open', async () => {
    const { realtime, controller } = setup()
    realtime.state = 'connecting'
    controller.start()
    await flush()
    expect(controller.getSnapshot()).toMatchObject({
      live: false,
      connection: 'connecting',
      reconnecting: false,
    })
    realtime.setState('open')
    expect(controller.getSnapshot()).toMatchObject({ live: true, connection: 'open' })

    const quiet = setup()
    quiet.controller.start()
    await flush()
    expect(quiet.controller.getSnapshot()).toMatchObject({
      live: true,
      connection: null,
      reconnecting: false,
    })
    const listener = vi.fn()
    quiet.controller.subscribe(listener)
    quiet.realtime.setState('open')
    quiet.realtime.setState('open')
    // A repeated state is no change.
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('without a realtime source there is no connection', async () => {
    const { controller } = setup(range(1, 5), { realtime: null })
    controller.start()
    await flush()
    expect(controller.getSnapshot()).toMatchObject({
      live: false,
      connection: null,
      reconnecting: false,
    })
  })

  it('accepts chat.* only on its own topic and only from the chat service (11.2)', async () => {
    const { realtime, controller, seqs } = setup()
    controller.start()
    await flush()
    const topic = `chat.conversation.${CONVERSATION}`
    // The user target (no topic), another topic, and a wrong sender are refused.
    realtime.emitRaw({ type: 'chat.message.created', payload: message(40) })
    realtime.emitRaw({
      type: 'chat.message.created',
      payload: message(40),
      topic: `chat.conversation.${OTHER_CONVERSATION}`,
    })
    realtime.emitRaw({ type: 'chat.message.created', payload: message(40), topic, src: 'realtime' })
    expect(seqs()).not.toContain(40)
    // The right topic with `src` chat, or an older client without `src`, applies.
    realtime.emitRaw({
      type: 'chat.message.created',
      payload: message(40),
      topic,
      src: CHAT_PRODUCER,
    })
    realtime.emitRaw({ type: 'chat.message.created', payload: message(41), topic })
    expect(seqs()).toEqual([1, 2, 3, 4, 5, 40, 41])
    expect(REALTIME_PRODUCER).toBe('realtime')
  })

  it('applies edits and deletes, and ignores other conversations and other types', async () => {
    const { realtime, controller } = setup()
    controller.start()
    await flush()
    realtime.emit(
      'chat.message.updated',
      message(2, { body: 'edited', editedAt: '2026-12-06T13:00:00.000Z' }),
    )
    realtime.emit('chat.message.deleted', {
      messageId: 'm-3',
      conversationId: CONVERSATION,
      seq: 3,
      deletedAt: '2026-12-06T14:00:00.000Z',
    })
    realtime.emit('chat.message.deleted', { nope: true })
    realtime.emit('chat.message.created', { seq: 'x' })
    realtime.emit('chat.read', { conversationId: CONVERSATION, lastReadSeq: 5 })
    realtime.emit('chat.message.created', message(6, { conversationId: OTHER_CONVERSATION }))
    realtime.emit('chat.message.created', message(6), `chat.conversation.${OTHER_CONVERSATION}`)
    realtime.emit('chat.message.deleted', {
      messageId: 'm-4',
      conversationId: OTHER_CONVERSATION,
      seq: 4,
      deletedAt: 'x',
    })
    await flush()
    const items = controller.getSnapshot().items
    expect(items.map((i) => i.seq)).toEqual([1, 2, 3, 4, 5])
    expect(items[1].body).toBe('edited')
    expect(items[2]).toMatchObject({ body: '', deletedAt: '2026-12-06T14:00:00.000Z' })
    expect(items[3].deletedAt).toBeNull()
  })

  it('shows a send at once and confirms it in place', async () => {
    const { server, controller } = setup()
    controller.start()
    await flush()
    const id = controller.send('hello', { mentions: [ALICE] })
    const optimistic = controller.getSnapshot().items.at(-1)
    expect(optimistic).toMatchObject({
      clientMessageId: id,
      status: 'pending',
      authorId: ME,
      body: 'hello',
      createdAt: '2026-12-06T12:00:00.000Z',
    })
    expect(optimistic?.seq).toBeUndefined()
    await flush()
    expect(server.sends).toEqual([{ clientMessageId: id, body: 'hello', mentions: [ALICE] }])
    const confirmed = controller.getSnapshot().items.at(-1)
    expect(confirmed).toMatchObject({ seq: 6, status: 'sent', key: optimistic?.key })
    expect(controller.getSnapshot().items).toHaveLength(6)
  })

  it('confirms a send by its realtime echo before the HTTP answer, without a duplicate', async () => {
    const { server, realtime, controller } = setup()
    controller.start()
    await flush()
    server.sendFailures = []
    const id = controller.send('hi')
    realtime.created(message(6, { clientMessageId: id, authorId: ME, body: 'hi' }))
    expect(controller.getSnapshot().items.filter((i) => i.clientMessageId === id)).toEqual([
      expect.objectContaining({ status: 'sent', seq: 6 }),
    ])
    await flush()
    expect(controller.getSnapshot().items.filter((i) => i.clientMessageId === id)).toHaveLength(1)
  })

  it('marks a failed send, retries it under the same client message id, or discards it', async () => {
    const { server, controller } = setup()
    controller.start()
    await flush()
    server.sendFailures.push(new Error('offline'), 'still offline')
    const id = controller.send('hello')
    await flush()
    expect(controller.getSnapshot().items.at(-1)).toMatchObject({
      status: 'failed',
      error: 'offline',
    })
    controller.retry(id)
    expect(controller.getSnapshot().items.at(-1)).toMatchObject({ status: 'pending' })
    await flush()
    expect(controller.getSnapshot().items.at(-1)).toMatchObject({
      status: 'failed',
      error: 'still offline',
    })
    controller.retry(id)
    await flush()
    expect(server.sends.map((s) => s.clientMessageId)).toEqual([id, id, id])
    expect(controller.getSnapshot().items.at(-1)).toMatchObject({ status: 'sent', seq: 6 })
    controller.retry(id) // nothing failed: no send
    expect(server.sends).toHaveLength(3)

    server.sendFailures.push({ odd: true })
    const other = controller.send('bye')
    await flush()
    expect(controller.getSnapshot().items.at(-1)).toMatchObject({
      status: 'failed',
      error: 'Request failed',
    })
    controller.discard(other)
    expect(controller.getSnapshot().items.map((i) => i.clientMessageId)).not.toContain(other)
    const before = controller.getSnapshot()
    controller.discard(other)
    expect(controller.getSnapshot()).toBe(before)
  })

  it('reports a failed first load and loads again on resync', async () => {
    const { server, controller, seqs } = setup()
    server.listFailures.push('down')
    controller.start()
    await flush()
    expect(controller.getSnapshot()).toMatchObject({ status: 'error' })
    expect(controller.getSnapshot().error?.message).toBe('down')
    await controller.resync()
    expect(controller.getSnapshot().status).toBe('ready')
    expect(seqs()).toEqual([1, 2, 3, 4, 5])
  })

  it('reports a refused subscription and still loads history', async () => {
    const { realtime, controller } = setup()
    realtime.refuse = new Error('forbidden')
    controller.start()
    await flush()
    expect(controller.getSnapshot()).toMatchObject({ status: 'ready', live: false })
    expect(controller.getSnapshot().liveError?.message).toBe('forbidden')
  })

  it('ignores every answer that lands after stop, and starts afresh', async () => {
    const { server, realtime, controller, seqs } = setup()
    server.holdLists = true
    controller.start()
    controller.send('lost')
    controller.stop()
    server.holdLists = false
    server.release()
    await flush()
    expect(realtime.unsubscribed).toEqual([TOPIC]) // the late subscription is let go
    expect(controller.getSnapshot().status).toBe('loading')
    await controller.loadOlder()
    await controller.resync()
    expect(server.queries).toHaveLength(1)

    server.listFailures.push(new Error('late'))
    controller.start()
    controller.stop()
    await flush()
    expect(controller.getSnapshot().error).toBeNull()

    controller.start()
    await flush()
    expect(seqs()).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('ignores late older pages, catch-ups and failures after stop', async () => {
    const { server, realtime, controller } = setup(range(1, 25))
    controller.start()
    await flush()
    server.holdLists = true
    const older = controller.loadOlder()
    controller.stop()
    server.release()
    await older
    expect(controller.getSnapshot().items).toHaveLength(10)

    controller.start()
    server.holdLists = false
    await flush()
    server.holdLists = true
    server.store()
    realtime.created(server.store())
    await flush()
    controller.stop()
    server.listFailures.push(new Error('late'))
    server.release()
    await flush()
    expect(controller.getSnapshot().syncError).toBeNull()

    controller.start()
    server.holdLists = false
    await flush()
    server.holdLists = true
    const failing = controller.loadOlder()
    controller.stop()
    server.listFailures.push(new Error('late'))
    server.release()
    await failing
    expect(controller.getSnapshot().olderError).toBeNull()
  })

  it('drops a catch-up that answers or fails after stop', async () => {
    for (const fail of [false, true]) {
      const { server, realtime, controller } = setup(range(1, 5))
      controller.start()
      await flush()
      server.holdLists = true
      server.store()
      realtime.created(server.store())
      await flush()
      expect(server.queries.at(-1)).toMatchObject({ since: 5 })
      controller.stop()
      if (fail) server.listFailures.push(new Error('late'))
      server.release()
      await flush()
      expect(controller.getSnapshot().syncError).toBeNull()
    }
  })

  it('drops a failed older page and a failed send that land after stop', async () => {
    const { server, controller } = setup(range(1, 25))
    controller.start()
    await flush()
    server.holdLists = true
    const older = controller.loadOlder()
    controller.stop()
    server.listFailures.push(new Error('late'))
    server.release()
    await older
    expect(controller.getSnapshot().olderError).toBeNull()

    server.holdLists = false
    controller.start()
    await flush()
    server.sendFailures.push(new Error('late'))
    controller.send('hi')
    controller.stop()
    await flush()
    expect(controller.getSnapshot().items.every((i) => i.status !== 'failed')).toBe(true)
  })

  it('lets go of a subscription that is refused after stop', async () => {
    const { realtime, controller } = setup(range(1, 5))
    realtime.refuse = new Error('forbidden')
    controller.start()
    controller.stop()
    await flush()
    expect(controller.getSnapshot().liveError).toBeNull()
  })

  it('catches up from nothing for an empty conversation', async () => {
    const { server, controller } = setup([])
    controller.start()
    await flush()
    await controller.resync()
    expect(server.queries.at(-1)).toMatchObject({ since: 0 })
  })

  it('works without realtime: history and own sends only', async () => {
    const { controller, seqs } = setup(range(1, 3), { realtime: null })
    controller.start()
    await flush()
    controller.send('solo')
    await flush()
    expect(seqs()).toEqual([1, 2, 3, 4])
    expect(controller.getSnapshot().live).toBe(false)
  })

  it('works with a realtime source that has no truncation or state hooks', async () => {
    const realtime = new FakeChatRealtime()
    const bare = {
      on: realtime.on.bind(realtime),
      subscribe: realtime.subscribe.bind(realtime),
    }
    const { controller } = setup(range(1, 3), { realtime: bare })
    controller.start()
    await flush()
    expect(controller.getSnapshot().live).toBe(true)
  })

  it('uses its defaults: page size, ids and clock', async () => {
    const server = new FakeChatServer(range(1, 3))
    const controller = createChatController({
      conversationId: CONVERSATION,
      userId: ME,
      api: server,
    })
    controller.start()
    await flush()
    expect(server.queries[0]).toEqual({ limit: 50 })
    const id = controller.send('x')
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
    expect(Date.parse(controller.getSnapshot().items.at(-1)?.createdAt ?? '')).not.toBeNaN()
  })
})

describe('randomClientMessageId', () => {
  it('makes a v4 UUID, with or without crypto.randomUUID', () => {
    expect(randomClientMessageId()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    )
    const original = globalThis.crypto
    Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true })
    try {
      const a = randomClientMessageId()
      expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
      expect(randomClientMessageId()).not.toBe(a)
    } finally {
      Object.defineProperty(globalThis, 'crypto', { value: original, configurable: true })
    }
  })
})
