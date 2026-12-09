# Notification components

The bell and the list for in-app notifications (notifications-live-1 3.2, D6).
They take plain props shaped like `node-service-notifications`' inbox rows, so
the portal's header and `/inbox` route pass the API data, and the live
`notify.*` events, straight in. They hold no data themselves: the app owns the
rows and the count, and the components show what they are given.

| Component          | Shows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Fed from                                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NotificationBell` | A bell with the unread count on a badge (`99+` above 99; hidden at 0) and in its accessible name (`Notifications, 3 unread`), announced politely as it changes. Clicking it opens a popover with the newest `maxItems` (5) rows, `Mark all as read` (disabled when nothing is unread) and `View all`. Opening a row calls `onOpen` with its link, marks it read (`markReadOnOpen`, on by default) and closes the popover. Open state is its own, or controlled with `open` / `onOpenChange`. | `count`: `GET /notifications/v1/users/{userId}/notifications/unread-count` → `count`, then the `count` of each `notify.created` / `notify.read` / `notify.read_all`. `notifications`: `GET …/notifications?limit=5`, plus `notify.created` rows |
| `NotificationList` | One row per notification: an unread dot and tint, the title (bold while unread), the body (two lines, one when `dense`), how long ago (`Just now`, `5m`, `3h`, `Yesterday`, `Wed`, `Nov 20`), and a mark-read button on unread rows. With `onOpen` a row is a button; without it, a row with a link is a plain link (an external one opens in a new tab) and a row without one is not clickable. Has loading, failed (with retry), empty and `Load more` states. `meta(n)` adds a caption line under a row's body (the inbox's type and organization).                             | `GET …/notifications?limit=&offset=&unread=` → `items[]`                                                                                                                                                                                        |

```tsx
// In a browser app, import the subpath: it needs only React and MUI, while the
// package root also carries the email renderer (mjml, which is Node-only).
import { NotificationBell, NotificationList } from '@agrippa-io/react-components/notifications'

<NotificationBell
  count={unread.count}
  notifications={latest}
  onOpenChange={(open) => open && refetchLatest()}
  onOpen={(n, href) => href && navigate(href)}
  onMarkRead={(n) => api.markRead(n.id)}
  onMarkAllRead={() => api.readAll(orgId)}
  onViewAll={() => navigate('/inbox')}
/>

<NotificationList
  notifications={page.items}
  onOpen={(n, href) => href && navigate(href)}
  onMarkRead={(n) => api.markRead(n.id)}
  hasMore={page.items.length === page.limit}
  onLoadMore={fetchNextPage}
/>
```

`count` is the service's unread count (D2), not the number of unread rows the
bell holds: the bell shows only the newest few. A row is a `NotificationItem`;
the service's `InboxNotification` fits as it is:

```ts
{
  id, title, body?, createdAt,
  readAt?: string | null,        // null or absent: unread
  templateKey?, organizationId?, // null: a user-level notification
  data?: { link?, conversationPath?, experimentPath?, ... },
}
```

## Live updates

The helpers apply the `notify.*` events to the rows the app holds, so the
bell and the list update without a refetch:

| Event             | Helper                                                                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `notify.created`  | `upsertNotification(rows, row)`: newest first, one row per id (delivery is at least once)                                                            |
| `notify.read`     | `markNotificationRead(rows, id, readAt)`                                                                                                             |
| `notify.read_all` | `markAllNotificationsRead(rows, readAt, organizationId)`: only that scope, as the service's read-all is; leave `organizationId` out to mark them all |

Take the badge's count from each event's `count`. On a reconnect, refetch the
latest rows and the count: `notify.*` events are ephemeral (D1).

## Helpers

`notifications.utils.ts` exports `formatBadgeCount` (`99+` above `MAX_BADGE`),
`isUnread`, `notificationLink` (`data.link`, then `conversationPath`, then
`experimentPath`), `isExternalLink`, `formatNotificationTime` (pass `now` and
`timeZone` for stable output), `bellLabel`, `notificationLabel`,
`sortNotifications`, `latestNotifications`, `countUnread` and the three live
helpers above.

## Stories

The stories are under `Components / molecules / Notifications`. Their rows
mirror the portal's notification mocks (react-dev-portal
`src/api/mocks/platform/notifications.ts`, 3.1).

- **NotificationBell:** closed with five unread, open, all read, `99+`,
  loading, failed, empty, read-only links, interactive (mark one read, open
  one, mark all read, with a `play` test) and live arrivals (a
  `notify.created` every three seconds, and a read-all from another device
  every fourth tick).
- **NotificationList:** default, dense, interactive mark read (with a `play`
  test), as links, all read, more pages, loading more, loading, failed and
  empty.
