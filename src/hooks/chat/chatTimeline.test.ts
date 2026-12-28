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
  timelineKey,
  upsertMessages,
} from './chatTimeline'
import type { ChatPendingMessage } from './chat.types'
import { CONVERSATION, ME, OTHER_CONVERSATION, message, range } from './testing/fakes'

const seqs = (t: { messages: { seq: number }[] }) => t.messages.map((m) => m.seq)

const pending = (
  clientMessageId: string,
  over: Partial<ChatPendingMessage> = {},
): ChatPendingMessage => ({
  clientMessageId,
  authorId: ME,
  body: 'hi',
  mentions: [],
  createdAt: '2026-12-06T12:00:00.000Z',
  status: 'pending',
  attempts: 1,
  ...over,
})

describe('chatTimeline', () => {
  it('starts empty and unloaded', () => {
    const t = createTimeline(CONVERSATION)
    expect(t).toMatchObject({
      messages: [],
      pending: [],
      loaded: false,
      hasOlder: false,
      verifiedThrough: null,
    })
    expect(oldestSeq(t)).toBeNull()
    expect(newestSeq(t)).toBeNull()
    expect(contiguousThrough(t)).toBeNull()
    expect(hasGap(t)).toBe(false)
  })

  it('orders by seq whatever order messages arrive in, one per seq', () => {
    let t = createTimeline(CONVERSATION)
    t = upsertMessages(t, [message(3), message(1)])
    t = upsertMessages(t, [message(2), message(3)])
    expect(seqs(t)).toEqual([1, 2, 3])
  })

  it('returns the same timeline when nothing changes', () => {
    const t = upsertMessages(createTimeline(CONVERSATION), [message(1)])
    expect(upsertMessages(t, [message(1)])).toBe(t)
    expect(upsertMessages(t, [message(9, { conversationId: OTHER_CONVERSATION })])).toBe(t)
  })

  it('keeps the later copy: an edit beats the original, a delete beats an edit, a stale copy loses', () => {
    let t = upsertMessages(createTimeline(CONVERSATION), [message(1)])
    const edited = message(1, { body: 'edited', editedAt: '2026-12-06T13:00:00.000Z' })
    t = upsertMessages(t, [edited])
    expect(t.messages[0].body).toBe('edited')
    t = upsertMessages(t, [message(1)])
    expect(t.messages[0].body).toBe('edited')
    const olderEdit = message(1, { body: 'first edit', editedAt: '2026-12-06T12:30:00.000Z' })
    expect(upsertMessages(t, [olderEdit]).messages[0].body).toBe('edited')
    const deleted = message(1, { body: '', deletedAt: '2026-12-06T14:00:00.000Z' })
    t = upsertMessages(t, [deleted])
    expect(t.messages[0].deletedAt).not.toBeNull()
    t = upsertMessages(t, [edited])
    expect(t.messages[0].deletedAt).not.toBeNull()
  })

  it('applies two edits to different messages in one batch, and reads an unparseable time as zero', () => {
    let t = upsertMessages(createTimeline(CONVERSATION), [message(1), message(2)])
    const edits = [
      message(1, { body: 'one', editedAt: '2026-12-06T13:00:00.000Z' }),
      message(2, { body: 'two', editedAt: '2026-12-06T13:00:00.000Z' }),
    ]
    t = upsertMessages(t, edits)
    expect(t.messages.map((m) => m.body)).toEqual(['one', 'two'])

    const garbled = message(1, { body: 'garbled', editedAt: 'not a date' })
    expect(upsertMessages(t, [garbled]).messages[0].body).toBe('one')
  })

  it('confirms a pending send by author and client message id', () => {
    let t = addPending(createTimeline(CONVERSATION), pending('mine'))
    t = upsertMessages(t, [message(1, { clientMessageId: 'mine', authorId: 'someone-else' })])
    expect(t.pending).toHaveLength(1)
    t = upsertMessages(t, [message(2, { clientMessageId: 'mine', authorId: ME })])
    expect(t.pending).toHaveLength(0)
    expect(seqs(t)).toEqual([1, 2])
  })

  it('drops live messages below the window while older ones exist, but takes an older page', () => {
    let t = applyNewestPage(createTimeline(CONVERSATION), { messages: range(51, 100), more: true })
    expect(t.hasOlder).toBe(true)
    expect(upsertMessages(t, [message(10)])).toBe(t)
    t = applyOlderPage(t, { messages: range(1, 50), more: false })
    expect(seqs(t)).toHaveLength(100)
    expect(t.hasOlder).toBe(false)
    expect(oldestSeq(t)).toBe(1)
  })

  it('keeps live messages that came before the newest page, and drops those below it', () => {
    let t = upsertMessages(createTimeline(CONVERSATION), [message(2), message(103)])
    t = applyNewestPage(t, { messages: range(51, 100), more: true })
    expect(seqs(t)).toEqual([...range(51, 100).map((m) => m.seq), 103])
    expect(t.verifiedThrough).toBe(100)
    expect(contiguousThrough(t)).toBe(100)
    expect(hasGap(t)).toBe(true)
  })

  it('verifies through 0 for an empty conversation', () => {
    const t = applyNewestPage(createTimeline(CONVERSATION), { messages: [], more: false })
    expect(t.verifiedThrough).toBe(0)
    expect(contiguousThrough(t)).toBe(0)
    expect(hasGap(t)).toBe(false)
    expect(hasGap(upsertMessages(t, [message(1)]))).toBe(false)
    expect(hasGap(upsertMessages(t, [message(2)]))).toBe(true)
  })

  it('finds the first hole above what history has verified', () => {
    let t = applyNewestPage(createTimeline(CONVERSATION), { messages: range(1, 5), more: false })
    t = upsertMessages(t, [message(6), message(8), message(9)])
    expect(contiguousThrough(t)).toBe(6)
    expect(hasGap(t)).toBe(true)
    t = upsertMessages(t, [message(7)])
    expect(contiguousThrough(t)).toBe(9)
    expect(hasGap(t)).toBe(false)
  })

  it('accepts a hole history could not fill once it is marked verified', () => {
    let t = applyNewestPage(createTimeline(CONVERSATION), { messages: range(1, 3), more: false })
    t = upsertMessages(t, [message(5)])
    expect(hasGap(t)).toBe(true)
    t = markVerified(t, 5)
    expect(hasGap(t)).toBe(false)
    expect(markVerified(t, 4)).toBe(t)
  })

  it('applies a delete to a held message and keeps an early one until the message comes', () => {
    let t = upsertMessages(createTimeline(CONVERSATION), [message(1, { mentions: ['x'] })])
    const del = {
      messageId: 'm-1',
      conversationId: CONVERSATION,
      seq: 1,
      deletedAt: '2026-12-06T15:00:00.000Z',
    }
    t = applyDeleted(t, del)
    expect(t.messages[0]).toMatchObject({ body: '', mentions: [], deletedAt: del.deletedAt })
    expect(applyDeleted(t, del)).toBe(t)
    expect(applyDeleted(t, { ...del, conversationId: OTHER_CONVERSATION })).toBe(t)

    t = applyDeleted(t, { ...del, messageId: 'm-2', seq: 2 })
    expect(t.tombstones[2]).toBe(del.deletedAt)
    t = upsertMessages(t, [message(2)])
    expect(t.messages[1]).toMatchObject({ seq: 2, body: '', deletedAt: del.deletedAt })
    expect(t.tombstones).toEqual({})
  })

  it('ignores a delete below the window while older ones exist', () => {
    const t = applyNewestPage(createTimeline(CONVERSATION), {
      messages: range(51, 100),
      more: true,
    })
    expect(
      applyDeleted(t, { messageId: 'm-3', conversationId: CONVERSATION, seq: 3, deletedAt: 'x' }),
    ).toBe(t)
  })

  it('fails, retries and discards pending sends', () => {
    let t = addPending(createTimeline(CONVERSATION), pending('a'))
    expect(retryPending(t, 'a')).toEqual(t) // only a failed send is retried
    t = failPending(t, 'a', 'offline')
    expect(t.pending[0]).toMatchObject({ status: 'failed', error: 'offline' })
    t = retryPending(t, 'a')
    expect(t.pending[0]).toMatchObject({ status: 'pending', error: undefined, attempts: 2 })
    expect(failPending(t, 'missing', 'x')).toBe(t)
    t = discardPending(t, 'a')
    expect(t.pending).toEqual([])
  })

  it('lists stored messages by seq, then pending sends, with a key that survives confirmation', () => {
    let t = upsertMessages(createTimeline(CONVERSATION), [message(2), message(1)])
    t = addPending(t, pending('p1'))
    t = failPending(addPending(t, pending('p2', { body: 'second' })), 'p2', 'nope')
    const items = timelineItems(t)
    expect(items.map((i) => i.status)).toEqual(['sent', 'sent', 'pending', 'failed'])
    expect(items[0]).toMatchObject({
      seq: 1,
      messageId: 'm-1',
      key: timelineKey(message(1).authorId, 'client-1'),
    })
    expect(items[2]).not.toHaveProperty('error')
    expect(items[3]).toMatchObject({
      body: 'second',
      error: 'nope',
      editedAt: null,
      deletedAt: null,
    })
    const pendingKey = items[2].key
    t = upsertMessages(t, [message(3, { clientMessageId: 'p1', authorId: ME })])
    expect(timelineItems(t).find((i) => i.seq === 3)?.key).toBe(pendingKey)
  })
})
