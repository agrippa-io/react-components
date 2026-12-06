/** A conversation's kind, as `node-service-chat` names it (chat-1 D1). */
export type ConversationKind = 'direct' | 'group' | 'channel'

/** Whether a direct conversation's peer is connected (realtime `presence.changed`). */
export type ConversationPresence = 'online' | 'offline'

/** The newest message in a conversation, as the list row shows it. */
export interface ConversationLastMessage {
  /** The message text, or the service's `preview` of it. */
  preview: string
  /** ISO time it was sent. */
  createdAt: string
  /** The author's display name. Shown before the preview in groups and channels. */
  authorName?: string
  /** True when the viewer sent it: the preview starts with `You:`. */
  fromMe?: boolean
  /** True when it was deleted: the row says `Message deleted`. */
  deleted?: boolean
}

/**
 * One row of the conversation list. It maps onto `GET /chat/v1/conversations`
 * (`conversations[]`) and the `chat.conversation.updated` payload; names come
 * from the directory, since chat stores user ids only.
 */
export interface ConversationSummary {
  id: string
  kind: ConversationKind
  /** The title: a group or channel's own, or the peer's name for a direct conversation. */
  title: string
  /** `unread` / `unreadCount`: `lastSeq - lastReadSeq` (D6). */
  unread: number
  /** Unread messages that mention the viewer: shows an `@` next to the count. */
  mentions?: number
  /** Muted: the unread badge is grey and the row says so. */
  muted?: boolean
  /** Archived: read-only; the row is dimmed and says so. */
  archived?: boolean
  lastMessage?: ConversationLastMessage | null
  /** The peer's presence, for a direct conversation. */
  presence?: ConversationPresence
  /** How many members are online, for a group or channel. */
  onlineCount?: number
  avatarUrl?: string
}

/** The highest unread count a badge spells out; above it the badge says `99+`. */
export const MAX_UNREAD = 99

/** `lastSeq - lastReadSeq`, never below zero (D6). */
export const unreadCount = (lastSeq: number, lastReadSeq: number): number =>
  Math.max(0, lastSeq - lastReadSeq)

/** The unread badge's text: `''` for none, `99+` above `max`. */
export const formatUnread = (count: number, max = MAX_UNREAD): string =>
  count <= 0 ? '' : count > max ? `${max}+` : String(count)

/** Up to two initials for an avatar: `Grace Hopper` → `GH`, `announcements` → `A`. */
export const conversationInitials = (title: string): string => {
  const words = title
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return '?'
  const letters = words.length === 1 ? [words[0][0]] : [words[0][0], words[words.length - 1][0]]
  return letters.join('').toUpperCase()
}

/** The preview line under the title. */
export const previewText = (kind: ConversationKind, message: ConversationLastMessage): string => {
  if (message.deleted) return 'Message deleted'
  const text = message.preview.replace(/\s+/g, ' ').trim()
  if (message.fromMe) return `You: ${text}`
  if (kind !== 'direct' && message.authorName) return `${message.authorName.split(' ')[0]}: ${text}`
  return text
}

export interface FormatTimeOptions {
  /** The time to measure from; defaults to now. Pass one for stable stories and tests. */
  now?: Date | string | number
  locale?: string
  /** An IANA zone, e.g. `UTC`; defaults to the browser's. */
  timeZone?: string
}

const dayKey = (date: Date, locale: string | undefined, timeZone: string | undefined): string =>
  new Intl.DateTimeFormat(locale ?? 'en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)

const DAY = 86_400_000

/**
 * The row's time: the time of day for today, `Yesterday`, the weekday within
 * the last week, the month and day this year, and the full date before that.
 */
export const formatConversationTime = (
  iso: string,
  { now = Date.now(), locale, timeZone }: FormatTimeOptions = {},
): string => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const ref = new Date(now)
  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone, ...options }).format(date)
  const today = dayKey(ref, locale, timeZone)
  if (dayKey(date, locale, timeZone) === today) return fmt({ hour: 'numeric', minute: '2-digit' })
  if (dayKey(date, locale, timeZone) === dayKey(new Date(ref.getTime() - DAY), locale, timeZone))
    return 'Yesterday'
  const age = ref.getTime() - date.getTime()
  if (age > 0 && age < 7 * DAY) return fmt({ weekday: 'short' })
  const sameYear =
    fmt({ year: 'numeric' }) ===
    new Intl.DateTimeFormat(locale, { timeZone, year: 'numeric' }).format(ref)
  return sameYear
    ? fmt({ month: 'short', day: 'numeric' })
    : fmt({ month: 'short', day: 'numeric', year: 'numeric' })
}

const sortTime = (c: ConversationSummary): number => {
  const t = c.lastMessage ? Date.parse(c.lastMessage.createdAt) : NaN
  return Number.isNaN(t) ? -Infinity : t
}

/** Newest activity first; conversations with no messages last, in the order given. */
export const sortConversations = (
  conversations: readonly ConversationSummary[],
): ConversationSummary[] =>
  conversations
    .map((c, i) => ({ c, i }))
    .sort((a, b) => sortTime(b.c) - sortTime(a.c) || a.i - b.i)
    .map(({ c }) => c)

/** The row's accessible name: title, kind, presence, unread and mentions, muted and archived. */
export const conversationLabel = (c: ConversationSummary): string => {
  const parts = [c.title]
  if (c.kind === 'channel') parts.push('channel')
  if (c.kind === 'group') parts.push('group')
  if (c.kind === 'direct' && c.presence) parts.push(c.presence)
  if (c.unread > 0) parts.push(`${formatUnread(c.unread)} unread`)
  if (c.mentions && c.mentions > 0)
    parts.push(c.mentions === 1 ? '1 mention' : `${c.mentions} mentions`)
  if (c.muted) parts.push('muted')
  if (c.archived) parts.push('archived')
  return parts.join(', ')
}
