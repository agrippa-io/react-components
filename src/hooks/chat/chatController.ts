// The engine behind `useChat`, with no React in it: it holds one
// conversation's timeline, listens to the realtime topic, loads history,
// catches up after gaps, truncated resumes and reconnects, and sends
// optimistically. A React Native app without hooks can drive it directly.

import { CHAT_PRODUCER } from './chat.types'
import type {
  ChatApi,
  ChatApiMessage,
  ChatApiMessageDeleted,
  ChatRealtimeMessage,
  ChatRealtimeSource,
  ChatTimelineItem,
} from './chat.types'
import {
  addPending,
  applyDeleted,
  applyNewestPage,
  applyOlderPage,
  contiguousThrough,
  createTimeline,
  discardPending,
  failPending,
  hasGap,
  markVerified,
  newestSeq,
  oldestSeq,
  retryPending,
  timelineItems,
  upsertMessages,
  type ChatTimeline,
} from './chatTimeline'

/** The realtime topic of one conversation: `chat.conversation.{id}`. */
export const chatConversationTopic = (conversationId: string): string =>
  `chat.conversation.${conversationId}`

export const CHAT_DEFAULT_PAGE_SIZE = 50

export interface ChatControllerOptions {
  conversationId: string
  /** The signed-in user: the author of optimistic sends. */
  userId: string
  api: ChatApi
  /** Live updates. Without one the timeline is history and own sends only. */
  realtime?: ChatRealtimeSource | null
  /** Messages per history page (the service allows at most 100). Default 50. */
  pageSize?: number
  /** Ask history for anything newer each time the connection comes back. Default true. */
  catchUpOnReconnect?: boolean
  /** The client message id of a new send. Default: a random UUID. */
  generateId?: () => string
  /** The clock for optimistic `createdAt`. */
  now?: () => Date
}

export type ChatLoadStatus = 'loading' | 'ready' | 'error'

/**
 * The realtime connection's state as the source last reported it: the
 * realtime client's `ConnectionState` (`idle`, `connecting`, `open`,
 * `reconnecting`, `paused`, `closed`). Any other string a source reports
 * passes through as it is.
 */
export type ChatConnectionState =
  | 'idle'
  | 'connecting'
  | 'open'
  | 'reconnecting'
  | 'paused'
  | 'closed'
  | (string & NonNullable<unknown>)

/** Whether `live` can be true in this connection state: open, or not reported at all. */
const connectionOpen = (connection: ChatConnectionState | null): boolean =>
  connection === null || connection === 'open'

/** The connection dropped and the client is bringing it back (`reconnecting`, or `connecting` after a drop). */
const isReconnecting = (connection: ChatConnectionState | null, dropped: boolean): boolean =>
  connection === 'reconnecting' || (connection === 'connecting' && dropped)

/** What the hook returns, minus the actions. */
export interface ChatSnapshot {
  conversationId: string
  /** Stored messages by `seq`, then optimistic sends. */
  items: ChatTimelineItem[]
  /** `loading` until the newest page arrives; `error` when it could not be loaded. */
  status: ChatLoadStatus
  /** Why the newest page could not be loaded. */
  error: Error | null
  hasOlder: boolean
  loadingOlder: boolean
  /** Why the last page of older messages could not be loaded. */
  olderError: Error | null
  /** A catch-up (gap fill) is in flight. */
  syncing: boolean
  /** Why the last catch-up failed. The next trigger, or `resync()`, tries again. */
  syncError: Error | null
  /**
   * New messages arrive now: the topic subscription is held and the
   * connection is open (or the source does not report its state). False
   * during a drop, even though the subscription is still held and resumes.
   */
  live: boolean
  /**
   * The realtime connection's state as last reported (`open`, `reconnecting`,
   * `paused`, `closed`, …): the source's `state` at start, then each
   * `onStateChange`. `null` without a realtime source, or when it reports none.
   */
  connection: ChatConnectionState | null
  /** The connection dropped and is coming back: say "Reconnecting…" rather than "Live". */
  reconnecting: boolean
  /** Why the topic subscription was refused. */
  liveError: Error | null
  /** The newest stored `seq` held: what to mark read. */
  lastSeq: number | null
}

export interface ChatController {
  getSnapshot(): ChatSnapshot
  subscribe(listener: () => void): () => void
  /** Subscribe to the topic and load the newest page. Calling it again starts afresh. */
  start(): void
  /** Let go of the topic and ignore every answer still in flight. */
  stop(): void
  loadOlder(): Promise<void>
  /** Show the message now and send it; returns its client message id. */
  send(body: string, options?: { mentions?: string[] }): string
  /** Send a failed message again under the same client message id. */
  retry(clientMessageId: string): void
  /** Drop a failed (or pending) message from the timeline. */
  discard(clientMessageId: string): void
  /** Reload after a failed first load, or catch up from history now. */
  resync(): Promise<void>
}

const asError = (error: unknown): Error =>
  error instanceof Error ? error : new Error(typeof error === 'string' ? error : 'Request failed')

/** A random v4 UUID, with a fallback where `crypto.randomUUID` is missing (older React Native). */
export const randomClientMessageId = (): string => {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto
  if (c?.randomUUID) return c.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0
    return (ch === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isMessage = (value: unknown): value is ChatApiMessage =>
  isObject(value) &&
  typeof value.seq === 'number' &&
  typeof value.conversationId === 'string' &&
  typeof value.clientMessageId === 'string' &&
  typeof value.authorId === 'string'

const isDeleted = (value: unknown): value is ChatApiMessageDeleted =>
  isObject(value) &&
  typeof value.seq === 'number' &&
  typeof value.conversationId === 'string' &&
  typeof value.deletedAt === 'string'

export const createChatController = (options: ChatControllerOptions): ChatController => {
  const {
    conversationId,
    userId,
    api,
    realtime = null,
    pageSize = CHAT_DEFAULT_PAGE_SIZE,
    catchUpOnReconnect = true,
    generateId = randomClientMessageId,
    now = () => new Date(),
  } = options
  const topic = chatConversationTopic(conversationId)

  let timeline: ChatTimeline = createTimeline(conversationId)
  let status: ChatLoadStatus = 'loading'
  let error: Error | null = null
  let loadingOlder = false
  let olderError: Error | null = null
  let syncing = false
  let syncError: Error | null = null
  let subscribed = false
  let liveError: Error | null = null
  let connection: ChatConnectionState | null = null
  /** The connection was open and went away; cleared when it is open again. */
  let dropped = false

  /** Bumped by start/stop: an answer from an older generation is ignored. */
  let generation = 0
  let running = false
  let catchUpAgain = false
  let catchUpForced = false
  const cleanups: Array<() => void> = []
  const listeners = new Set<() => void>()

  const build = (): ChatSnapshot => ({
    conversationId,
    items: timelineItems(timeline),
    status,
    error,
    hasOlder: timeline.hasOlder,
    loadingOlder,
    olderError,
    syncing,
    syncError,
    live: subscribed && connectionOpen(connection),
    liveError,
    connection,
    reconnecting: isReconnecting(connection, dropped),
    lastSeq: newestSeq(timeline),
  })
  let snapshot = build()

  const emit = () => {
    snapshot = build()
    for (const listener of [...listeners]) listener()
  }

  const current = (gen: number) => running && gen === generation

  /**
   * Page history `since` the newest whole `seq` until the service has no more.
   * Forced (a truncated resume, a reconnect, `resync`) it runs even with no
   * hole in sight; otherwise only when a message is held past a hole.
   */
  const catchUp = async (force = false): Promise<void> => {
    if (!running || !timeline.loaded) return
    if (syncing) {
      catchUpAgain = true
      catchUpForced = catchUpForced || force
      return
    }
    if (!force && !hasGap(timeline)) return
    const gen = generation
    syncing = true
    syncError = null
    emit()
    const newestAtStart = newestSeq(timeline) ?? 0
    // A loaded timeline always has a verified floor, so the `?? 0` is a guard.
    /* v8 ignore next -- @preserve */
    let since = contiguousThrough(timeline) ?? 0
    try {
      for (;;) {
        const page = await api.listMessages(conversationId, { since })
        if (!current(gen)) return
        timeline = upsertMessages(timeline, page.messages)
        if (page.messages.length)
          since = Math.max(since, page.messages[page.messages.length - 1].seq)
        emit()
        if (!page.more || !page.messages.length) break
      }
      // History has answered for everything up to here: a hole it did not
      // fill is a message the service no longer has, not one to ask for again.
      timeline = markVerified(timeline, Math.max(since, newestAtStart))
    } catch (err) {
      if (!current(gen)) return
      syncError = asError(err)
    }
    syncing = false
    emit()
    const again = catchUpAgain
    const forced = catchUpForced
    catchUpAgain = false
    catchUpForced = false
    if (syncError === null && (again || hasGap(timeline))) await catchUp(forced)
  }

  const loadNewest = async (gen: number): Promise<void> => {
    status = 'loading'
    error = null
    emit()
    try {
      const page = await api.listMessages(conversationId, { limit: pageSize })
      if (!current(gen)) return
      timeline = applyNewestPage(timeline, page)
      status = 'ready'
    } catch (err) {
      if (!current(gen)) return
      status = 'error'
      error = asError(err)
    }
    emit()
    if (status === 'ready') await catchUp()
  }

  const onRealtime = (message: ChatRealtimeMessage) => {
    // Only this conversation's topic, and only from the chat service: a user-target or other-topic `chat.*` is not a timeline message.
    if (message.topic !== topic) return
    if (message.src !== undefined && message.src !== CHAT_PRODUCER) return
    const { payload } = message
    if (message.type === 'chat.message.created' || message.type === 'chat.message.updated') {
      if (!isMessage(payload) || payload.conversationId !== conversationId) return
      timeline = upsertMessages(timeline, [payload])
    } else if (message.type === 'chat.message.deleted') {
      if (!isDeleted(payload) || payload.conversationId !== conversationId) return
      timeline = applyDeleted(timeline, payload)
    } else {
      return
    }
    emit()
    void catchUp()
  }

  const listen = (gen: number) => {
    if (!realtime) return
    cleanups.push(realtime.on('chat.*', onRealtime))
    if (realtime.onTruncated) {
      cleanups.push(
        realtime.onTruncated((info) => {
          if (info.topic === null || info.topic === topic) void catchUp(true)
        }),
      )
    }
    connection = realtime.state ?? null
    if (realtime.onStateChange) {
      let wasOpen = true
      cleanups.push(
        realtime.onStateChange((state) => {
          const open = state === 'open'
          if (connection === 'open' && !open) dropped = true
          if (open) dropped = false
          const changed = state !== connection
          connection = state
          if (changed) emit()
          if (open && !wasOpen && catchUpOnReconnect) void catchUp(true)
          wasOpen = open
        }),
      )
    }
    realtime.subscribe(topic).then(
      (subscription) => {
        if (!current(gen)) {
          subscription.unsubscribe()
          return
        }
        cleanups.push(() => subscription.unsubscribe())
        subscribed = true
        liveError = null
        emit()
      },
      (err) => {
        if (!current(gen)) return
        subscribed = false
        liveError = asError(err)
        emit()
      },
    )
  }

  const dispatchSend = (clientMessageId: string, body: string, mentions: string[]) => {
    const gen = generation
    api.sendMessage(conversationId, { clientMessageId, body, mentions }).then(
      (stored) => {
        if (!current(gen)) return
        timeline = upsertMessages(timeline, [stored])
        emit()
        void catchUp()
      },
      (err) => {
        if (!current(gen)) return
        timeline = failPending(timeline, clientMessageId, asError(err).message)
        emit()
      },
    )
  }

  const stop = () => {
    running = false
    generation += 1
    for (const cleanup of cleanups.splice(0)) cleanup()
    subscribed = false
    connection = null
    dropped = false
  }

  return {
    getSnapshot: () => snapshot,

    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    start() {
      stop()
      running = true
      const gen = generation
      timeline = createTimeline(conversationId)
      loadingOlder = false
      olderError = null
      syncing = false
      syncError = null
      liveError = null
      catchUpAgain = false
      catchUpForced = false
      listen(gen)
      void loadNewest(gen)
    },

    stop,

    async loadOlder() {
      const oldest = oldestSeq(timeline)
      if (!running || !timeline.loaded || !timeline.hasOlder || loadingOlder || oldest === null)
        return
      const gen = generation
      loadingOlder = true
      olderError = null
      emit()
      try {
        const page = await api.listMessages(conversationId, { before: oldest, limit: pageSize })
        if (!current(gen)) return
        timeline = applyOlderPage(timeline, page)
      } catch (err) {
        if (!current(gen)) return
        olderError = asError(err)
      }
      loadingOlder = false
      emit()
    },

    send(body, { mentions = [] } = {}) {
      const clientMessageId = generateId()
      timeline = addPending(timeline, {
        clientMessageId,
        authorId: userId,
        body,
        mentions,
        createdAt: now().toISOString(),
        status: 'pending',
        attempts: 1,
      })
      emit()
      dispatchSend(clientMessageId, body, mentions)
      return clientMessageId
    },

    retry(clientMessageId) {
      const failed = timeline.pending.find(
        (p) => p.clientMessageId === clientMessageId && p.status === 'failed',
      )
      if (!failed) return
      timeline = retryPending(timeline, clientMessageId)
      emit()
      dispatchSend(clientMessageId, failed.body, failed.mentions)
    },

    discard(clientMessageId) {
      const next = discardPending(timeline, clientMessageId)
      if (next === timeline) return
      timeline = next
      emit()
    },

    async resync() {
      if (!running) return
      if (status === 'error') return loadNewest(generation)
      return catchUp(true)
    },
  }
}
