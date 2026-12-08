import {
  bellLabel,
  countUnread,
  formatBadgeCount,
  formatNotificationTime,
  isExternalLink,
  isUnread,
  latestNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationLabel,
  notificationLink,
  sortNotifications,
  upsertNotification,
  type NotificationItem,
} from './notifications.utils'
import {
  NOTIFICATIONS,
  STORY_NOW,
  STORY_TIME,
  UNREAD_COUNT,
  arrival,
} from './storybook/notifications.fixtures'

const at = (iso: string): NotificationItem => ({
  id: iso,
  title: 't',
  createdAt: iso,
  readAt: null,
})

describe('formatBadgeCount', () => {
  it('is empty at zero or below, the count, then 99+', () => {
    expect(formatBadgeCount(0)).toBe('')
    expect(formatBadgeCount(-2)).toBe('')
    expect(formatBadgeCount(Number.NaN)).toBe('')
    expect(formatBadgeCount(7)).toBe('7')
    expect(formatBadgeCount(99)).toBe('99')
    expect(formatBadgeCount(100)).toBe('99+')
    expect(formatBadgeCount(12, 9)).toBe('9+')
  })
})

describe('isUnread', () => {
  it('is unread while readAt is null or absent', () => {
    expect(isUnread({ id: 'a', title: 'a', createdAt: STORY_NOW, readAt: null })).toBe(true)
    expect(isUnread({ id: 'a', title: 'a', createdAt: STORY_NOW })).toBe(true)
    expect(isUnread({ id: 'a', title: 'a', createdAt: STORY_NOW, readAt: STORY_NOW })).toBe(false)
  })
})

describe('notificationLink', () => {
  it('reads link, then conversationPath, then experimentPath', () => {
    const base = { id: 'a', title: 'a', createdAt: STORY_NOW }
    expect(notificationLink({ ...base, data: { link: '/a', conversationPath: '/b' } })).toBe('/a')
    expect(
      notificationLink({ ...base, data: { conversationPath: '/b', experimentPath: '/c' } }),
    ).toBe('/b')
    expect(notificationLink({ ...base, data: { experimentPath: '/c' } })).toBe('/c')
    expect(notificationLink({ ...base, data: { link: '  ', experimentPath: '/c' } })).toBe('/c')
    expect(notificationLink({ ...base, data: { link: 42 } })).toBeNull()
    expect(notificationLink(base)).toBeNull()
  })

  it('tells external links apart', () => {
    expect(isExternalLink('https://agrippa.io/blog')).toBe(true)
    expect(isExternalLink('HTTP://x.io')).toBe(true)
    expect(isExternalLink('/inbox')).toBe(false)
  })
})

describe('formatNotificationTime', () => {
  const ago = (ms: number) => new Date(Date.parse(STORY_NOW) - ms).toISOString()
  const f = (iso: string) => formatNotificationTime(iso, STORY_TIME)

  it('goes from Just now through minutes, hours, Yesterday, weekday and date', () => {
    expect(f(ago(10_000))).toBe('Just now')
    expect(f(new Date(Date.parse(STORY_NOW) + 60_000).toISOString())).toBe('Just now')
    expect(f(ago(5 * 60_000))).toBe('5m')
    expect(f(ago(59 * 60_000))).toBe('59m')
    expect(f(ago(5 * 3_600_000))).toBe('5h')
    expect(f('2026-12-04T23:00:00Z')).toBe('Yesterday')
    expect(f('2026-12-02T09:00:00Z')).toBe('Wed')
    expect(f('2026-11-20T09:00:00Z')).toBe('Nov 20')
    expect(f('2025-10-20T09:00:00Z')).toBe('Oct 20, 2025')
    expect(f('not a date')).toBe('')
  })

  it('defaults to now', () => {
    expect(formatNotificationTime(new Date().toISOString())).toBe('Just now')
  })
})

describe('labels', () => {
  it('name the bell with its unread count', () => {
    expect(bellLabel(0)).toBe('Notifications')
    expect(bellLabel(3)).toBe('Notifications, 3 unread')
    expect(bellLabel(250, 'Alerts')).toBe('Alerts, 99+ unread')
  })

  it('name a row by title, unread and time', () => {
    expect(notificationLabel(NOTIFICATIONS[0], '2m')).toBe('Invoice INV-1030 paid, unread, 2m')
    expect(notificationLabel(NOTIFICATIONS[6])).toBe('Tip: filter your inbox')
  })
})

describe('ordering', () => {
  it('sorts newest first, ties by id, bad dates last', () => {
    const a = at('2026-12-01T00:00:00Z')
    const b = at('2026-12-03T00:00:00Z')
    const tie1 = { ...a, id: 'x1' }
    const tie2 = { ...a, id: 'x2' }
    const bad = { ...a, id: 'bad', createdAt: 'nope' }
    expect(sortNotifications([bad, a, b]).map((n) => n.id)).toEqual([b.id, a.id, 'bad'])
    expect(sortNotifications([tie1, tie2]).map((n) => n.id)).toEqual(['x2', 'x1'])
    expect(sortNotifications([tie2, tie1]).map((n) => n.id)).toEqual(['x2', 'x1'])
    expect(sortNotifications([tie1, { ...tie1 }]).map((n) => n.id)).toEqual(['x1', 'x1'])
  })

  it('takes the newest few', () => {
    expect(latestNotifications([...NOTIFICATIONS].reverse()).map((n) => n.id)).toEqual(
      NOTIFICATIONS.slice(0, 5).map((n) => n.id),
    )
    expect(latestNotifications(NOTIFICATIONS, 2)).toHaveLength(2)
    expect(latestNotifications(NOTIFICATIONS, -1)).toEqual([])
  })
})

describe('live updates', () => {
  it('upserts an arrival on top and keeps one row per id', () => {
    const one = upsertNotification(NOTIFICATIONS, arrival(1, 5))
    expect(one[0].id).toBe('live-1')
    expect(one).toHaveLength(NOTIFICATIONS.length + 1)
    const again = upsertNotification(one, { ...arrival(1, 5), title: 'changed' })
    expect(again).toHaveLength(one.length)
    expect(again[0].title).toBe('changed')
  })

  it('marks one read, keeping the time of one already read', () => {
    const read = markNotificationRead(NOTIFICATIONS, 'n-10', STORY_NOW)
    expect(read[0].readAt).toBe(STORY_NOW)
    expect(countUnread(read)).toBe(UNREAD_COUNT - 1)
    const earlier = NOTIFICATIONS[5].readAt
    expect(markNotificationRead(NOTIFICATIONS, 'n-5', STORY_NOW)[5].readAt).toBe(earlier)
    expect(markNotificationRead(NOTIFICATIONS, 'n-9')[1].readAt).toEqual(expect.any(String))
  })

  it('marks all read, or only one scope', () => {
    expect(countUnread(markAllNotificationsRead(NOTIFICATIONS, STORY_NOW))).toBe(0)
    expect(countUnread(markAllNotificationsRead(NOTIFICATIONS))).toBe(0)
    const orgOnly = markAllNotificationsRead(NOTIFICATIONS, STORY_NOW, 'org-acme')
    expect(orgOnly.filter(isUnread).map((n) => n.id)).toEqual(['n-6'])
    const userLevel = markAllNotificationsRead(NOTIFICATIONS, STORY_NOW, null)
    expect(countUnread(userLevel)).toBe(UNREAD_COUNT - 1)
    expect(userLevel.find((n) => n.id === 'n-6')!.readAt).toBe(STORY_NOW)
  })
})
