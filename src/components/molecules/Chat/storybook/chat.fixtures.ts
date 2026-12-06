import type { ChatMessageView, ChatPerson } from '../chat.types'

/** Sample members and messages for the chat stories and tests. */
export const people: ChatPerson[] = [
  { id: 'u-ada', name: 'Ada Lovelace' },
  { id: 'u-grace', name: 'Grace Hopper' },
  { id: 'u-alan', name: 'Alan Turing' },
  { id: 'u-katherine', name: 'Katherine Johnson' },
]

export const ME = 'u-ada'

const LINES = [
  'Morning! Is the deploy still on for today?',
  'Yes, after the migration finishes.',
  'I will keep an eye on the dashboards.',
  'Ping me if the error rate moves.',
  'Looks clean so far.',
  'Shipping the release notes now.',
  'Can someone review the retention change?',
  'On it.',
  'Approved, one small comment on the job schedule.',
  'Thanks, fixed.',
]

/**
 * `count` messages over `days` days ending at `end`, round-robin between the
 * members, with `seq` from `firstSeq`.
 */
export const makeMessages = ({
  count,
  firstSeq = 1,
  end = new Date('2026-12-06T16:00:00Z'),
  days = 3,
}: {
  count: number
  firstSeq?: number
  end?: Date
  days?: number
}): ChatMessageView[] => {
  const span = days * 24 * 60 * 60 * 1000
  const step = Math.max(1, Math.floor(span / Math.max(1, count)))
  const start = end.getTime() - step * (count - 1)
  return Array.from({ length: count }, (_, i) => {
    const seq = firstSeq + i
    const author = people[Math.floor(seq / 2) % people.length]
    return {
      messageId: `m-${seq}`,
      clientMessageId: `c-${seq}`,
      seq,
      authorId: author.id,
      body: `${LINES[seq % LINES.length]}`,
      mentions: [],
      createdAt: new Date(start + step * i).toISOString(),
      editedAt: null,
      deletedAt: null,
    }
  })
}

/** A short conversation showing every message state. */
export const conversation: ChatMessageView[] = [
  {
    messageId: 'm-1',
    clientMessageId: 'c-1',
    seq: 1,
    authorId: 'u-grace',
    body: 'Morning! Is the deploy still on for today?',
    mentions: [],
    createdAt: '2026-12-04T09:02:00Z',
  },
  {
    messageId: 'm-2',
    clientMessageId: 'c-2',
    seq: 2,
    authorId: 'u-ada',
    body: 'Yes, after the migration finishes.',
    mentions: [],
    createdAt: '2026-12-04T09:05:00Z',
    editedAt: '2026-12-04T09:06:00Z',
  },
  {
    messageId: 'm-3',
    clientMessageId: 'c-3',
    seq: 3,
    authorId: 'u-alan',
    body: 'Wrong channel, sorry.',
    mentions: [],
    createdAt: '2026-12-05T14:30:00Z',
    deletedAt: '2026-12-05T14:31:00Z',
  },
  {
    messageId: 'm-4',
    clientMessageId: 'c-4',
    seq: 4,
    authorId: 'u-grace',
    body: '@Ada Lovelace can you review the retention change?\n@Alan Turing too, if you have time.',
    mentions: ['u-ada', 'u-alan'],
    createdAt: '2026-12-06T10:15:00Z',
  },
  {
    messageId: 'm-5',
    clientMessageId: 'c-5',
    seq: 5,
    authorId: 'u-grace',
    body: 'It changes the daily job schedule.',
    mentions: [],
    createdAt: '2026-12-06T10:16:00Z',
  },
  {
    clientMessageId: 'c-pending',
    authorId: 'u-ada',
    body: 'On it, give me ten minutes.',
    mentions: [],
    createdAt: '2026-12-06T10:20:00Z',
    status: 'pending',
  },
  {
    clientMessageId: 'c-failed',
    authorId: 'u-ada',
    body: 'Approved, one small comment on the schedule.',
    mentions: [],
    createdAt: '2026-12-06T10:21:00Z',
    status: 'failed',
    error: 'Not sent: you are offline',
  },
]
