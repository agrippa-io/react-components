import * as root from '../../../index'
import * as notifications from './index'

// The notifications kit is published twice: from the package root and as the
// `@agrippa-io/react-components/notifications` subpath (this barrel, a separate
// Vite entry with no mjml). Both must carry the same components and helpers.
describe('Notifications exports', () => {
  const names = [
    'NotificationBell',
    'NotificationList',
    'formatBadgeCount',
    'countUnread',
    'upsertNotification',
    'markNotificationRead',
    'markAllNotificationsRead',
  ] as const

  it.each(names)('the notifications subpath exports %s', (name) => {
    expect(notifications[name]).toBeDefined()
  })

  it.each(names)('the package root exports the same %s', (name) => {
    expect((root as Record<string, unknown>)[name]).toBe(notifications[name])
  })
})
