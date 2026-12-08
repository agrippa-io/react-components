/**
 * One in-app notification as the bell and the list show it. It is the
 * service's inbox row (`GET /notifications/v1/users/{userId}/notifications` →
 * `items[]`) with only the fields the components read required, so a row from
 * the API, from `notify.created` or from a mock fits as it is.
 */
export interface NotificationItem {
  id: string
  title: string
  body?: string
  /** ISO time it was created: the list's order and the time shown. */
  createdAt: string
  /** ISO time it was read; null (or absent) while unread. */
  readAt?: string | null
  templateKey?: string
  /** The organization it belongs to; null for a user-level one. */
  organizationId?: string | null
  /** The template data. `link`, `conversationPath` or `experimentPath` is where it points. */
  data?: Record<string, unknown>
}

/** Above this the badge shows `99+`. */
export const MAX_BADGE = 99

/** The badge text: empty at zero, the count, or `99+` above `max`. */
export const formatBadgeCount = (count: number, max = MAX_BADGE): string => {
  if (!Number.isFinite(count) || count <= 0) return ''
  return count > max ? `${max}+` : String(Math.floor(count))
}

export const isUnread = (n: NotificationItem): boolean =>
  n.readAt === null || n.readAt === undefined

/** The keys of `data` a notification's link is read from, in order. */
export const NOTIFICATION_LINK_KEYS = ['link', 'conversationPath', 'experimentPath'] as const

/** Where a notification points (`data.link`, then `conversationPath`, then `experimentPath`), or null. */
export const notificationLink = (n: NotificationItem): string | null => {
  for (const key of NOTIFICATION_LINK_KEYS) {
    const value = n.data?.[key]
    if (typeof value === 'string' && value.trim() !== '') return value
  }
  return null
}

/** True for an absolute http(s) link, which should open in a new tab. */
export const isExternalLink = (href: string): boolean => /^https?:\/\//i.test(href)

export interface NotificationTimeOptions {
  /** The time to measure from; defaults to now. Pass one for stable stories and tests. */
  now?: Date | string | number
  locale?: string
  /** An IANA zone, e.g. `UTC`; defaults to the browser's. */
  timeZone?: string
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const dayKey = (date: Date, locale: string | undefined, timeZone: string | undefined): string =>
  new Intl.DateTimeFormat(locale ?? 'en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)

/**
 * How long ago: `Just now` under a minute (or in the future), `5m` under an
 * hour, `3h` the same day, `Yesterday`, the weekday within a week, then the
 * date (with the year when it is not this year's).
 */
export const formatNotificationTime = (
  iso: string,
  { now = Date.now(), locale, timeZone }: NotificationTimeOptions = {},
): string => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const ref = new Date(now)
  const age = ref.getTime() - date.getTime()
  if (age < MINUTE) return 'Just now'
  if (age < HOUR) return `${Math.floor(age / MINUTE)}m`
  const sameDay = dayKey(date, locale, timeZone) === dayKey(ref, locale, timeZone)
  if (sameDay) return `${Math.floor(age / HOUR)}h`
  if (dayKey(date, locale, timeZone) === dayKey(new Date(ref.getTime() - DAY), locale, timeZone))
    return 'Yesterday'
  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone, ...options }).format(date)
  if (age < 7 * DAY) return fmt({ weekday: 'short' })
  const sameYear =
    fmt({ year: 'numeric' }) ===
    new Intl.DateTimeFormat(locale, { timeZone, year: 'numeric' }).format(ref)
  return sameYear
    ? fmt({ month: 'short', day: 'numeric' })
    : fmt({ month: 'short', day: 'numeric', year: 'numeric' })
}

/** The bell's accessible name, e.g. `Notifications, 3 unread`. */
export const bellLabel = (count: number, title = 'Notifications'): string => {
  const text = formatBadgeCount(count)
  return text ? `${title}, ${text} unread` : title
}

/** A row's accessible name, e.g. `Invoice INV-1001 paid, unread, 5m`. */
export const notificationLabel = (n: NotificationItem, time?: string): string =>
  [n.title, isUnread(n) ? 'unread' : null, time || null].filter(Boolean).join(', ')

const createdTime = (n: NotificationItem): number => {
  const t = Date.parse(n.createdAt)
  return Number.isNaN(t) ? -Infinity : t
}

/** Newest first by `createdAt`, then by id (newest id first), as the service lists them. */
export const sortNotifications = <T extends NotificationItem>(items: readonly T[]): T[] =>
  [...items].sort(
    (a, b) => createdTime(b) - createdTime(a) || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0),
  )

/** The newest `limit` notifications (what the bell's popover shows). */
export const latestNotifications = <T extends NotificationItem>(
  items: readonly T[],
  limit = 5,
): T[] => sortNotifications(items).slice(0, Math.max(0, limit))

/**
 * Adds a notification (`notify.created`), or replaces the row with the same
 * id, keeping the list newest first. Delivery is at least once, so the same
 * id arriving twice keeps one row.
 */
export const upsertNotification = <T extends NotificationItem>(items: readonly T[], item: T): T[] =>
  sortNotifications([...items.filter((n) => n.id !== item.id), item])

/** Marks one notification read (`notify.read`); a row already read keeps its time. */
export const markNotificationRead = <T extends NotificationItem>(
  items: readonly T[],
  id: string,
  at: string = new Date().toISOString(),
): T[] => items.map((n) => (n.id === id && isUnread(n) ? { ...n, readAt: at } : n))

/**
 * Marks every unread notification read (`notify.read_all`). Pass
 * `organizationId` to limit it to one scope (null: the user-level ones), as
 * the service's read-all is; leave it out to mark them all.
 */
export const markAllNotificationsRead = <T extends NotificationItem>(
  items: readonly T[],
  at: string = new Date().toISOString(),
  organizationId?: string | null,
): T[] =>
  items.map((n) => {
    if (!isUnread(n)) return n
    if (organizationId !== undefined && (n.organizationId ?? null) !== organizationId) return n
    return { ...n, readAt: at }
  })

/** How many of `items` are unread. */
export const countUnread = (items: readonly NotificationItem[]): number =>
  items.filter(isUnread).length
