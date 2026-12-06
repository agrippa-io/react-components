import type { ChatMessageView } from './chat.types'
import {
  buildMessageRows,
  formatDayLabel,
  formatMessageTime,
  personInitials,
  orderMessages,
  splitMentions,
  toDayKey,
} from './chat.utils'
import { conversation, people } from './storybook/chat.fixtures'

const msg = (seq: number | undefined, over: Partial<ChatMessageView> = {}): ChatMessageView => ({
  clientMessageId: `c-${seq ?? over.clientMessageId}`,
  seq,
  authorId: 'u-grace',
  body: `message ${seq}`,
  createdAt: '2026-12-06T10:00:00Z',
  ...over,
})

describe('dates', () => {
  it('cuts days in the given zone', () => {
    expect(toDayKey('2026-12-06T02:00:00Z', { timeZone: 'UTC' })).toBe('2026-12-06')
    expect(toDayKey('2026-12-06T02:00:00Z', { timeZone: 'America/Los_Angeles' })).toBe('2026-12-05')
  })

  it('labels today, yesterday, this year and earlier years', () => {
    const now = new Date('2026-12-06T16:00:00Z')
    const opts = { now, timeZone: 'UTC', locale: 'en-US' }
    expect(formatDayLabel('2026-12-06', opts)).toBe('Today')
    expect(formatDayLabel('2026-12-05', opts)).toBe('Yesterday')
    expect(formatDayLabel('2026-12-01', opts)).toBe('Tuesday, December 1')
    expect(formatDayLabel('2025-12-01', opts)).toBe('Monday, December 1, 2025')
    expect(formatDayLabel('2026-12-06')).toMatch(/\w/)
  })

  it('formats the time of a message', () => {
    expect(formatMessageTime('2026-12-06T09:41:00Z', { timeZone: 'UTC', locale: 'en-US' })).toBe(
      '9:41 AM',
    )
  })
})

describe('orderMessages', () => {
  it('orders by seq with pending sends last, keeping their order', () => {
    const ordered = orderMessages([
      msg(undefined, { clientMessageId: 'p1' }),
      msg(3),
      msg(1),
      msg(undefined, { clientMessageId: 'p2' }),
      msg(2),
    ])
    expect(ordered.map((m) => m.clientMessageId)).toEqual(['c-1', 'c-2', 'c-3', 'p1', 'p2'])
  })
})

describe('buildMessageRows', () => {
  it('adds a separator per day and groups runs by author', () => {
    const rows = buildMessageRows(conversation, { timeZone: 'UTC', currentUserId: 'u-ada' })
    expect(rows.map((r) => (r.kind === 'message' ? [r.key, r.showHeader] : r.key))).toEqual([
      'day:2026-12-04',
      ['c-1', true],
      ['c-2', true],
      'day:2026-12-05',
      ['c-3', true],
      'day:2026-12-06',
      ['c-4', true],
      ['c-5', false],
      ['c-pending', true],
      ['c-failed', false],
    ])
  })

  it('starts a new header after the group window, or between deleted and kept messages', () => {
    const rows = buildMessageRows(
      [
        msg(1, { createdAt: '2026-12-06T10:00:00Z' }),
        msg(2, { createdAt: '2026-12-06T10:10:00Z' }),
        msg(3, { createdAt: '2026-12-06T10:11:00Z', deletedAt: '2026-12-06T10:12:00Z' }),
      ],
      { timeZone: 'UTC' },
    )
    expect(
      rows.filter((r) => r.kind === 'message').map((r) => r.kind === 'message' && r.showHeader),
    ).toEqual([true, true, true])
  })

  it('puts the unread line above the first unread message from someone else', () => {
    const rows = buildMessageRows([msg(1), msg(2, { authorId: 'u-ada' }), msg(3), msg(4)], {
      lastReadSeq: 1,
      currentUserId: 'u-ada',
      timeZone: 'UTC',
    })
    expect(rows.map((r) => r.key)).toEqual(['day:2026-12-06', 'c-1', 'c-2', 'unread', 'c-3', 'c-4'])
    const none = buildMessageRows([msg(1), msg(2)], { lastReadSeq: 2, timeZone: 'UTC' })
    expect(none.some((r) => r.kind === 'unread')).toBe(false)
  })

  it('marks where each other member has read up to', () => {
    const rows = buildMessageRows(
      [msg(1), msg(2, { authorId: 'u-alan' }), msg(3), msg(undefined, { clientMessageId: 'p' })],
      {
        currentUserId: 'u-ada',
        timeZone: 'UTC',
        readPositions: [
          { userId: 'u-ada', lastReadSeq: 3 },
          { userId: 'u-alan', lastReadSeq: 1 },
          { userId: 'u-katherine', lastReadSeq: 9 },
          { userId: 'u-zero', lastReadSeq: 0 },
          { userId: 'u-grace', lastReadSeq: 3 },
        ],
      },
    )
    const readBy = Object.fromEntries(
      rows.flatMap((r) => (r.kind === 'message' ? [[r.key, r.readBy]] : [])),
    )
    expect(readBy).toEqual({
      'c-1': ['u-alan'],
      'c-2': [],
      'c-3': ['u-katherine'],
      p: [],
    })
  })

  it('skips a reader with no message at or before their position', () => {
    const rows = buildMessageRows([msg(5)], { readPositions: [{ userId: 'u-x', lastReadSeq: 2 }] })
    expect(rows[1].kind === 'message' && rows[1].readBy).toEqual([])
  })
})

describe('splitMentions', () => {
  it('splits out the mentioned names, longest first', () => {
    const extra = [...people, { id: 'u-ada-2', name: 'Ada' }]
    expect(
      splitMentions('hi @Ada Lovelace and @Ada and @Grace Hopper', ['u-ada', 'u-ada-2'], extra),
    ).toEqual([
      { text: 'hi ' },
      { text: '@Ada Lovelace', mention: people[0] },
      { text: ' and ' },
      { text: '@Ada', mention: extra[4] },
      { text: ' and @Grace Hopper' },
    ])
  })

  it('returns the body when nobody is mentioned', () => {
    expect(splitMentions('plain')).toEqual([{ text: 'plain' }])
    expect(splitMentions('@Ada Lovelace', ['u-ada'], people)).toEqual([
      { text: '@Ada Lovelace', mention: people[0] },
    ])
  })
})

it('makes initials', () => {
  expect(personInitials('Ada Lovelace')).toBe('AL')
  expect(personInitials('  grace  ')).toBe('G')
  expect(personInitials('A B C')).toBe('AB')
})
