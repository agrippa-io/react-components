import type { ChatMessageView, ChatPerson, ChatReadPositionView } from './chat.types'

export interface ChatDateOptions {
  /** IANA zone the days are cut in; the viewer's zone when left out. */
  timeZone?: string
  locale?: string
}

const DAY_MS = 24 * 60 * 60 * 1000

/** `YYYY-MM-DD` of an instant in a zone. */
export const toDayKey = (iso: string | Date, { timeZone }: ChatDateOptions = {}): string => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(iso))
  const get = (type: string) => parts.find((p) => p.type === type)?.value
  return `${get('year')}-${get('month')}-${get('day')}`
}

/**
 * The label of a day separator: `Today`, `Yesterday`, the weekday and date in
 * the current year, and the full date before it.
 */
export const formatDayLabel = (
  dayKey: string,
  { now = new Date(), timeZone, locale }: ChatDateOptions & { now?: Date } = {},
): string => {
  const today = toDayKey(now, { timeZone })
  if (dayKey === today) return 'Today'
  if (dayKey === toDayKey(new Date(now.getTime() - DAY_MS), { timeZone })) return 'Yesterday'
  // Noon UTC of that calendar day, formatted in UTC, so the zone cannot move it.
  const date = new Date(`${dayKey}T12:00:00Z`)
  const sameYear = dayKey.slice(0, 4) === today.slice(0, 4)
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: sameYear ? undefined : 'numeric',
  }).format(date)
}

/** The time of day a message was sent, e.g. `9:41 AM`. */
export const formatMessageTime = (iso: string, { timeZone, locale }: ChatDateOptions = {}) =>
  new Intl.DateTimeFormat(locale, { timeZone, hour: 'numeric', minute: '2-digit' }).format(
    new Date(iso),
  )

/**
 * Messages in display order: sent messages by `seq`, then pending and failed
 * sends (which have no `seq` yet) in the order given. The sort is stable.
 */
export const orderMessages = (messages: ChatMessageView[]): ChatMessageView[] =>
  messages
    .map((message, index) => ({ message, index }))
    .sort((a, b) => {
      const sa = a.message.seq ?? Number.POSITIVE_INFINITY
      const sb = b.message.seq ?? Number.POSITIVE_INFINITY
      return sa === sb ? a.index - b.index : sa - sb
    })
    .map(({ message }) => message)

export type ChatRow =
  | { kind: 'day'; key: string; dayKey: string }
  | { kind: 'unread'; key: string }
  | {
      kind: 'message'
      key: string
      message: ChatMessageView
      /** False when it continues the previous author's run, so the name and avatar are left out. */
      showHeader: boolean
      /** Members whose read position stops at this message. */
      readBy: string[]
    }

export interface BuildRowsOptions extends ChatDateOptions {
  currentUserId?: string
  /** The viewer's read position: a `New messages` line goes above the first unread message. */
  lastReadSeq?: number
  /** Other members' read positions, shown as `Seen by` under the last message each has read. */
  readPositions?: ChatReadPositionView[]
  /** Messages by one author closer than this share a header. Default 5 minutes. */
  groupWindowMs?: number
}

/**
 * Turns messages into the list's rows: a separator per day, the unread line,
 * and each message with its header and read markers worked out. Rows are keyed
 * by `clientMessageId`, so a pending message keeps its row when it is confirmed.
 */
export const buildMessageRows = (
  messages: ChatMessageView[],
  {
    currentUserId,
    lastReadSeq,
    readPositions = [],
    groupWindowMs = 5 * 60 * 1000,
    timeZone,
  }: BuildRowsOptions = {},
): ChatRow[] => {
  const ordered = orderMessages(messages)

  const readBy = new Map<string, string[]>()
  for (const position of readPositions) {
    if (position.userId === currentUserId || position.lastReadSeq < 1) continue
    let target: ChatMessageView | undefined
    for (const m of ordered) {
      if (m.seq !== undefined && m.seq <= position.lastReadSeq) target = m
    }
    if (!target || target.authorId === position.userId) continue
    const list = readBy.get(target.clientMessageId) ?? []
    list.push(position.userId)
    readBy.set(target.clientMessageId, list)
  }

  const rows: ChatRow[] = []
  let day: string | undefined
  let previous: ChatMessageView | undefined
  let unreadPlaced = lastReadSeq === undefined
  for (const message of ordered) {
    const dayKey = toDayKey(message.createdAt, { timeZone })
    let breakRun = false
    if (dayKey !== day) {
      rows.push({ kind: 'day', key: `day:${dayKey}`, dayKey })
      day = dayKey
      breakRun = true
    }
    if (
      !unreadPlaced &&
      message.seq !== undefined &&
      message.seq > (lastReadSeq as number) &&
      message.authorId !== currentUserId
    ) {
      rows.push({ kind: 'unread', key: 'unread' })
      unreadPlaced = true
      breakRun = true
    }
    const showHeader =
      breakRun ||
      !previous ||
      previous.authorId !== message.authorId ||
      Boolean(previous.deletedAt) !== Boolean(message.deletedAt) ||
      new Date(message.createdAt).getTime() - new Date(previous.createdAt).getTime() > groupWindowMs
    rows.push({
      kind: 'message',
      key: message.clientMessageId,
      message,
      showHeader,
      readBy: readBy.get(message.clientMessageId) ?? [],
    })
    previous = message
  }
  return rows
}

export type MentionSegment = { text: string; mention?: ChatPerson }

/**
 * Splits a body into text and `@Name` mentions of the people it mentions, so
 * the mentions can be highlighted. Names not in `mentions` stay plain text.
 */
export const splitMentions = (
  body: string,
  mentions: string[] = [],
  people: ChatPerson[] = [],
): MentionSegment[] => {
  const mentioned = people
    .filter((p) => mentions.includes(p.id))
    .sort((a, b) => b.name.length - a.name.length)
  if (mentioned.length === 0) return [{ text: body }]
  const segments: MentionSegment[] = []
  let text = ''
  let i = 0
  while (i < body.length) {
    const person =
      body[i] === '@' ? mentioned.find((p) => body.startsWith(`@${p.name}`, i)) : undefined
    if (person) {
      if (text) segments.push({ text })
      text = ''
      segments.push({ text: `@${person.name}`, mention: person })
      i += person.name.length + 1
    } else {
      text += body[i]
      i += 1
    }
  }
  if (text) segments.push({ text })
  return segments
}

/** Initials for an avatar: `Ada Lovelace` → `AL`. */
export const personInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
