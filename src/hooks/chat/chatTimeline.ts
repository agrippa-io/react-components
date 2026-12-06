// The timeline of one conversation as plain data, and the pure steps that move
// it: order by `seq`, dedupe by `seq` and by client message id, optimistic
// sends, and how far the history is known to be whole (gap detection, D2/D5).
// `createChatController` drives these steps; they are exported so other
// runtimes (a React Native store, a test) can drive them too.

import type {
  ChatApiMessage,
  ChatApiMessageDeleted,
  ChatApiMessagePage,
  ChatPendingMessage,
  ChatTimelineItem,
} from './chat.types'

export interface ChatTimeline {
  conversationId: string
  /** Stored messages, ascending by `seq`, one per `seq`. */
  messages: ChatApiMessage[]
  /** Optimistic sends not yet confirmed, in the order they were sent. */
  pending: ChatPendingMessage[]
  /** Deletes that arrived before their message: `seq` → `deletedAt`. */
  tombstones: Record<number, string>
  /** The newest page has loaded. Until then live messages are kept but no gap is looked for. */
  loaded: boolean
  /** Older messages exist below the oldest one held. */
  hasOlder: boolean
  /**
   * History has answered for every `seq` up to this one: each is held, or the
   * service does not have it. `null` until the newest page loads.
   */
  verifiedThrough: number | null
}

export const createTimeline = (conversationId: string): ChatTimeline => ({
  conversationId,
  messages: [],
  pending: [],
  tombstones: {},
  loaded: false,
  hasOlder: false,
  verifiedThrough: null,
})

/** The key a row keeps from optimistic send to stored message. */
export const timelineKey = (authorId: string, clientMessageId: string): string =>
  `${authorId}:${clientMessageId}`

export const oldestSeq = (timeline: ChatTimeline): number | null =>
  timeline.messages.length ? timeline.messages[0].seq : null

export const newestSeq = (timeline: ChatTimeline): number | null =>
  timeline.messages.length ? timeline.messages[timeline.messages.length - 1].seq : null

/** The index of the first message with `seq >= target`. */
const lowerBound = (messages: ChatApiMessage[], target: number): number => {
  let lo = 0
  let hi = messages.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (messages[mid].seq < target) lo = mid + 1
    else hi = mid
  }
  return lo
}

const time = (iso: string | null): number => (iso ? Date.parse(iso) || 0 : -1)

/** Of two copies of one message, the later one: a delete beats an edit, a later edit beats an earlier one, a tie keeps the held copy. */
const later = (held: ChatApiMessage, incoming: ChatApiMessage): ChatApiMessage => {
  if (held.deletedAt && !incoming.deletedAt) return held
  if (incoming.deletedAt && !held.deletedAt) return incoming
  return time(held.editedAt) >= time(incoming.editedAt) ? held : incoming
}

const tombstoned = (message: ChatApiMessage, deletedAt: string): ChatApiMessage => ({
  ...message,
  body: '',
  mentions: [],
  deletedAt: message.deletedAt ?? deletedAt,
})

export interface UpsertOptions {
  /** Take messages below the oldest held even while older ones exist (a page of older history). */
  allowOlder?: boolean
}

/**
 * Merge stored messages into the timeline: in `seq` order, one per `seq`,
 * keeping the later copy of each. A message confirms the pending send with
 * the same author and client message id. Messages of other conversations are
 * ignored, and so are messages below the held window while older ones exist
 * (paging older loads them, so no hole opens in the middle).
 */
export const upsertMessages = (
  timeline: ChatTimeline,
  incoming: readonly ChatApiMessage[],
  { allowOlder = false }: UpsertOptions = {},
): ChatTimeline => {
  let messages = timeline.messages
  let pending = timeline.pending
  let { tombstones } = timeline
  let changed = false
  const floor = timeline.loaded && timeline.hasOlder && !allowOlder ? oldestSeq(timeline) : null

  for (const raw of incoming) {
    if (raw.conversationId !== timeline.conversationId) continue
    if (floor !== null && raw.seq < floor) continue

    let message = raw
    const deletedAt = tombstones[raw.seq]
    if (deletedAt !== undefined) {
      message = tombstoned(raw, deletedAt)
      tombstones = { ...tombstones }
      delete tombstones[raw.seq]
    }

    const at = lowerBound(messages, message.seq)
    const held = messages[at]
    if (held && held.seq === message.seq) {
      const kept = later(held, message)
      if (kept !== held) {
        messages = messages === timeline.messages ? [...messages] : messages
        messages[at] = kept
        changed = true
      }
    } else {
      messages = messages === timeline.messages ? [...messages] : messages
      messages.splice(at, 0, message)
      changed = true
    }

    const confirmed = pending.findIndex(
      (p) => p.clientMessageId === message.clientMessageId && p.authorId === message.authorId,
    )
    if (confirmed !== -1) {
      pending = pending.filter((_, i) => i !== confirmed)
      changed = true
    }
  }

  if (!changed && tombstones === timeline.tombstones) return timeline
  return { ...timeline, messages, pending, tombstones }
}

/** Apply `chat.message.deleted`: the body goes. A delete that beats its message is kept until the message comes. */
export const applyDeleted = (
  timeline: ChatTimeline,
  deleted: ChatApiMessageDeleted,
): ChatTimeline => {
  if (deleted.conversationId !== timeline.conversationId) return timeline
  const at = lowerBound(timeline.messages, deleted.seq)
  const held = timeline.messages[at]
  if (held && held.seq === deleted.seq) {
    if (held.deletedAt && !held.body) return timeline
    const messages = [...timeline.messages]
    messages[at] = tombstoned(held, deleted.deletedAt)
    return { ...timeline, messages }
  }
  const floor = timeline.loaded && timeline.hasOlder ? oldestSeq(timeline) : null
  if (floor !== null && deleted.seq < floor) return timeline
  return { ...timeline, tombstones: { ...timeline.tombstones, [deleted.seq]: deleted.deletedAt } }
}

/**
 * The newest page loaded (no bound): it is whole, so history is verified
 * through its newest `seq` (0 for an empty conversation). Live messages that
 * came first are kept; any below the page while older ones exist are dropped.
 */
export const applyNewestPage = (timeline: ChatTimeline, page: ChatApiMessagePage): ChatTimeline => {
  const pageNewest = page.messages.length ? page.messages[page.messages.length - 1].seq : 0
  const pageOldest = page.messages.length ? page.messages[0].seq : null
  const kept =
    page.more && pageOldest !== null
      ? timeline.messages.filter((m) => m.seq >= pageOldest)
      : timeline.messages
  const merged = upsertMessages({ ...timeline, messages: kept }, page.messages, {
    allowOlder: true,
  })
  return {
    ...merged,
    loaded: true,
    hasOlder: page.more,
    verifiedThrough: Math.max(timeline.verifiedThrough ?? 0, pageNewest),
  }
}

/** A page of older history (`before` the oldest held). */
export const applyOlderPage = (timeline: ChatTimeline, page: ChatApiMessagePage): ChatTimeline => ({
  ...upsertMessages(timeline, page.messages, { allowOlder: true }),
  hasOlder: page.more,
})

/** A catch-up finished: history is whole through `through`. */
export const markVerified = (timeline: ChatTimeline, through: number): ChatTimeline =>
  timeline.verifiedThrough !== null && timeline.verifiedThrough >= through
    ? timeline
    : { ...timeline, verifiedThrough: through }

/**
 * The newest `seq` with nothing missing below it, back to `verifiedThrough`:
 * what a catch-up asks history `since`. `null` before the newest page loads.
 */
export const contiguousThrough = (timeline: ChatTimeline): number | null => {
  if (timeline.verifiedThrough === null) return null
  let through = timeline.verifiedThrough
  for (let i = lowerBound(timeline.messages, through + 1); i < timeline.messages.length; i++) {
    if (timeline.messages[i].seq !== through + 1) break
    through += 1
  }
  return through
}

/** A message is held past a hole: the hook pages history `since` the hole to fill it. */
export const hasGap = (timeline: ChatTimeline): boolean => {
  if (!timeline.loaded) return false
  const through = contiguousThrough(timeline)
  const newest = newestSeq(timeline)
  return through !== null && newest !== null && newest > through
}

export const addPending = (timeline: ChatTimeline, message: ChatPendingMessage): ChatTimeline => ({
  ...timeline,
  pending: [...timeline.pending, message],
})

const updatePending = (
  timeline: ChatTimeline,
  clientMessageId: string,
  update: (message: ChatPendingMessage) => ChatPendingMessage | null,
): ChatTimeline => {
  const at = timeline.pending.findIndex((p) => p.clientMessageId === clientMessageId)
  if (at === -1) return timeline
  const next = update(timeline.pending[at])
  const pending = [...timeline.pending]
  if (next) pending[at] = next
  else pending.splice(at, 1)
  return { ...timeline, pending }
}

export const failPending = (
  timeline: ChatTimeline,
  clientMessageId: string,
  error: string,
): ChatTimeline =>
  updatePending(timeline, clientMessageId, (p) => ({ ...p, status: 'failed', error }))

/** A failed send goes again under the same client message id, so the service stores it once. */
export const retryPending = (timeline: ChatTimeline, clientMessageId: string): ChatTimeline =>
  updatePending(timeline, clientMessageId, (p) =>
    p.status === 'failed'
      ? { ...p, status: 'pending', error: undefined, attempts: p.attempts + 1 }
      : p,
  )

export const discardPending = (timeline: ChatTimeline, clientMessageId: string): ChatTimeline =>
  updatePending(timeline, clientMessageId, () => null)

/** The rows to show: stored messages by `seq`, then optimistic sends in the order sent. */
export const timelineItems = (timeline: ChatTimeline): ChatTimelineItem[] => [
  ...timeline.messages.map(
    (m): ChatTimelineItem => ({
      key: timelineKey(m.authorId, m.clientMessageId),
      messageId: m.messageId,
      clientMessageId: m.clientMessageId,
      seq: m.seq,
      authorId: m.authorId,
      body: m.body,
      mentions: m.mentions,
      createdAt: m.createdAt,
      editedAt: m.editedAt,
      deletedAt: m.deletedAt,
      status: 'sent',
    }),
  ),
  ...timeline.pending.map(
    (p): ChatTimelineItem => ({
      key: timelineKey(p.authorId, p.clientMessageId),
      clientMessageId: p.clientMessageId,
      authorId: p.authorId,
      body: p.body,
      mentions: p.mentions,
      createdAt: p.createdAt,
      editedAt: null,
      deletedAt: null,
      status: p.status,
      ...(p.error !== undefined ? { error: p.error } : {}),
    }),
  ),
]
