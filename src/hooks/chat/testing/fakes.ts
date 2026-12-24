// Test doubles for the chat hook: a history server with the service's paging
// rules, and a realtime source a test drives by hand. Published as
// `@agrippa-io/react-components/chat/testing` so apps (the portal, React
// Native) can drive `useChat` in their own stories and tests without copying
// them.

import type {
  ChatApi,
  ChatApiMessage,
  ChatApiMessagePage,
  ChatApiMessageQuery,
  ChatApiSendMessage,
  ChatRealtimeMessage,
  ChatRealtimeSource,
  ChatRealtimeState,
} from '../chat.types'

export const CONVERSATION = 'c0000000-0000-4000-8000-000000000001'
export const OTHER_CONVERSATION = 'c0000000-0000-4000-8000-000000000002'
export const ME = 'u0000000-0000-4000-8000-00000000000a'
export const ALICE = 'u0000000-0000-4000-8000-00000000000b'

export const message = (seq: number, over: Partial<ChatApiMessage> = {}): ChatApiMessage => ({
  messageId: `m-${seq}`,
  conversationId: CONVERSATION,
  organizationId: 'org-1',
  seq,
  clientMessageId: `client-${seq}`,
  authorId: ALICE,
  body: `message ${seq}`,
  mentions: [],
  createdAt: new Date(Date.UTC(2026, 11, 6, 12, 0, seq)).toISOString(),
  editedAt: null,
  deletedAt: null,
  ...over,
})

export const range = (from: number, to: number): ChatApiMessage[] =>
  Array.from({ length: to - from + 1 }, (_, i) => message(from + i))

export interface Deferred<T> {
  promise: Promise<T>
  resolve(value: T): void
  reject(error: unknown): void
}

export const deferred = <T>(): Deferred<T> => {
  let resolve!: (value: T) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

/** Let every settled promise run its callbacks. */
export const flush = async (times = 10): Promise<void> => {
  for (let i = 0; i < times; i++) await Promise.resolve()
}

/**
 * The service's history: `limit` newest, `before` newest below, `since` every
 * message above (up to `sinceLimit`). Sends store with the next `seq`,
 * idempotent by author + client message id.
 */
export class FakeChatServer implements ChatApi {
  messages: ChatApiMessage[] = []
  queries: ChatApiMessageQuery[] = []
  sends: ChatApiSendMessage[] = []
  sinceLimit = 500
  /** Fail the next list calls with these errors, in order. */
  listFailures: unknown[] = []
  /** Fail the next sends with these errors, in order. */
  sendFailures: unknown[] = []
  /** Hold list answers until released (`holdLists = true`, then `release()`). */
  holdLists = false
  private held: Array<() => void> = []

  /** The signed-in user: sends are stored as theirs. */
  readonly userId: string

  constructor(messages: ChatApiMessage[] = [], { userId = ME }: { userId?: string } = {}) {
    this.messages = [...messages]
    this.userId = userId
  }

  get lastSeq(): number {
    return this.messages.reduce((max, m) => Math.max(max, m.seq), 0)
  }

  release(): void {
    for (const run of this.held.splice(0)) run()
  }

  listMessages = (
    conversationId: string,
    query: ChatApiMessageQuery,
  ): Promise<ChatApiMessagePage> => {
    this.queries.push(query)
    const answer = (): ChatApiMessagePage => {
      if (this.listFailures.length) throw this.listFailures.shift()
      const all = this.messages
        .filter((m) => m.conversationId === conversationId)
        .sort((a, b) => a.seq - b.seq)
      if (query.since !== undefined && query.since !== null) {
        const above = all.filter((m) => m.seq > (query.since as number))
        return { messages: above.slice(0, this.sinceLimit), more: above.length > this.sinceLimit }
      }
      const limit = query.limit ?? 50
      const below =
        query.before !== undefined ? all.filter((m) => m.seq < (query.before as number)) : all
      return { messages: below.slice(-limit), more: below.length > limit }
    }
    if (!this.holdLists) return Promise.resolve().then(answer)
    return new Promise((resolve, reject) => {
      this.held.push(() => {
        try {
          resolve(answer())
        } catch (err) {
          reject(err)
        }
      })
    })
  }

  sendMessage = (conversationId: string, body: ChatApiSendMessage): Promise<ChatApiMessage> => {
    this.sends.push(body)
    return Promise.resolve().then(() => {
      if (this.sendFailures.length) throw this.sendFailures.shift()
      const existing = this.messages.find(
        (m) => m.clientMessageId === body.clientMessageId && m.authorId === this.userId,
      )
      if (existing) return existing
      const stored = message(this.lastSeq + 1, {
        conversationId,
        clientMessageId: body.clientMessageId,
        authorId: this.userId,
        body: body.body,
        mentions: body.mentions,
      })
      this.messages.push(stored)
      return stored
    })
  }

  /** Store a message from someone else (as another client would), returning it. */
  store(over: Partial<ChatApiMessage> = {}): ChatApiMessage {
    const stored = message(this.lastSeq + 1, over)
    this.messages.push(stored)
    return stored
  }
}

/** A realtime source the test drives: `emit`, `truncate`, `setState`. */
export class FakeChatRealtime implements ChatRealtimeSource {
  handlers = new Set<(message: ChatRealtimeMessage) => void>()
  truncatedHandlers = new Set<(info: { topic: string | null }) => void>()
  stateHandlers = new Set<(state: ChatRealtimeState) => void>()
  subscribed: string[] = []
  unsubscribed: string[] = []
  refuse: unknown = null
  state: ChatRealtimeState | undefined = undefined

  on(_type: 'chat.*', handler: (message: ChatRealtimeMessage) => void): () => void {
    this.handlers.add(handler)
    return () => this.handlers.delete(handler)
  }

  subscribe(topic: string): Promise<{ unsubscribe(): void }> {
    if (this.refuse) return Promise.reject(this.refuse)
    this.subscribed.push(topic)
    return Promise.resolve({ unsubscribe: () => this.unsubscribed.push(topic) })
  }

  onTruncated(handler: (info: { topic: string | null }) => void): () => void {
    this.truncatedHandlers.add(handler)
    return () => this.truncatedHandlers.delete(handler)
  }

  onStateChange(handler: (state: ChatRealtimeState) => void): () => void {
    this.stateHandlers.add(handler)
    return () => this.stateHandlers.delete(handler)
  }

  emit(
    type: string,
    payload: unknown,
    topic: string | undefined = `chat.conversation.${CONVERSATION}`,
  ): void {
    for (const handler of [...this.handlers]) handler({ type, payload, topic })
  }

  /** Deliver a message exactly as given: no topic (the user target), or a `src`. */
  emitRaw(message: { type: string; payload: unknown; topic?: string; src?: string }): void {
    for (const handler of [...this.handlers]) handler(message)
  }

  created(...messages: ChatApiMessage[]): void {
    for (const m of messages)
      this.emit('chat.message.created', m, `chat.conversation.${m.conversationId}`)
  }

  truncate(topic: string | null = `chat.conversation.${CONVERSATION}`): void {
    for (const handler of [...this.truncatedHandlers]) handler({ topic })
  }

  setState(state: ChatRealtimeState): void {
    this.state = state
    for (const handler of [...this.stateHandlers]) handler(state)
  }
}
