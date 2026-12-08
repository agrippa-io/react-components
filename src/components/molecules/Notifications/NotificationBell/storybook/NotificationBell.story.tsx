import React, { useEffect, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'

import { NotificationBell } from '../NotificationBell'
import {
  countUnread,
  markAllNotificationsRead,
  markNotificationRead,
  upsertNotification,
  type NotificationItem,
} from '../../notifications.utils'
import {
  NOTIFICATIONS,
  STORY_NOW,
  STORY_TIME,
  UNREAD_COUNT,
  arrival,
} from '../../storybook/notifications.fixtures'

const meta: Meta<typeof NotificationBell> = {
  title: 'Components / molecules / Notifications / NotificationBell',
  component: NotificationBell,
  args: {
    count: UNREAD_COUNT,
    notifications: NOTIFICATIONS,
    timeOptions: STORY_TIME,
    onOpen: fn(),
    onMarkRead: fn(),
    onMarkAllRead: fn(),
    onViewAll: fn(),
    onOpenChange: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ display: 'flex', justifyContent: 'flex-end', width: 440, minHeight: 560 }}>
        <Story />
      </div>
    ),
  ],
}
export default meta

type Story = StoryObj<typeof NotificationBell>

// While the popover is open the page behind it is aria-hidden, so the bell is found with `hidden`.
const bellIn = (canvas: ReturnType<typeof within>, name: string | RegExp) =>
  canvas.getByRole('button', { name, hidden: true })

/** Five unread: the badge shows the count. Click the bell to open it. */
export const Default: Story = {}

/** Open: the newest five, `Mark all as read` and `View all`. */
export const Open: Story = { args: { open: true } }

/** Nothing unread: no badge, and `Mark all as read` is disabled. */
export const AllRead: Story = {
  args: {
    open: true,
    count: 0,
    notifications: markAllNotificationsRead(NOTIFICATIONS, STORY_NOW),
  },
}

/** Large counts cap at `99+`. */
export const ManyUnread: Story = { args: { count: 140 } }

export const Loading: Story = { args: { open: true, loading: true } }

export const Failed: Story = {
  args: { open: true, error: 'Notifications could not be loaded.', onRetry: fn() },
}

export const Empty: Story = { args: { open: true, count: 0, notifications: [] } }

/** Without `onMarkRead` and `onMarkAllRead`: read-only rows that link where they point. */
export const ReadOnly: Story = {
  args: {
    open: true,
    onOpen: undefined,
    onMarkRead: undefined,
    onMarkAllRead: undefined,
    onViewAll: undefined,
    viewAllHref: '/inbox',
  },
}

const useInbox = (initial: NotificationItem[]) => {
  const [items, setItems] = useState(initial)
  return {
    items,
    count: countUnread(items),
    add: (n: NotificationItem) => setItems((xs) => upsertNotification(xs, n)),
    read: (n: NotificationItem) => setItems((xs) => markNotificationRead(xs, n.id, STORY_NOW)),
    readAll: () => setItems((xs) => markAllNotificationsRead(xs, STORY_NOW)),
  }
}

/** Mark one read, open one (which marks it read too), then mark all read: the badge follows. */
export const Interactive: Story = {
  render: (args) => {
    const inbox = useInbox(NOTIFICATIONS)
    return (
      <NotificationBell
        {...args}
        count={inbox.count}
        notifications={inbox.items}
        onMarkRead={(n) => {
          inbox.read(n)
          args.onMarkRead?.(n)
        }}
        onMarkAllRead={() => {
          inbox.readAll()
          args.onMarkAllRead?.()
        }}
      />
    )
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Notifications, 5 unread' }))
    await expect(args.onOpenChange).toHaveBeenCalledWith(true)
    const dialog = await screen.findByRole('dialog', { name: 'Notifications' })

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Mark Invoice INV-1030 paid as read' }),
    )
    await expect(bellIn(canvas, 'Notifications, 4 unread')).toBeInTheDocument()

    await userEvent.click(
      within(dialog).getByRole('button', { name: /^Ada Lovelace mentioned you, unread/ }),
    )
    await expect(args.onOpen).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'n-9' }),
      '/chat/release',
    )
    await expect(bellIn(canvas, 'Notifications, 3 unread')).toBeInTheDocument()

    await userEvent.click(bellIn(canvas, 'Notifications, 3 unread'))
    const reopened = await screen.findByRole('dialog', { name: 'Notifications' })
    await userEvent.click(within(reopened).getByRole('button', { name: 'Mark all as read' }))
    await expect(bellIn(canvas, 'Notifications')).toBeInTheDocument()
    await expect(within(reopened).getByRole('button', { name: 'Mark all as read' })).toBeDisabled()
  },
}

/**
 * Live: a `notify.created` arrives every three seconds and the badge counts
 * up; every fourth tick another device reads everything (`notify.read_all`).
 */
export const LiveArrivals: Story = {
  args: { open: true },
  render: (args) => {
    const inbox = useInbox(NOTIFICATIONS.slice(2))
    const [tick, setTick] = useState(0)
    useEffect(() => {
      const timer = setInterval(() => setTick((t) => t + 1), 3000)
      return () => clearInterval(timer)
    }, [])
    useEffect(() => {
      if (tick === 0) return
      if (tick % 4 === 0) inbox.readAll()
      else inbox.add(arrival(tick, tick * 3))
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tick])
    return (
      <NotificationBell
        {...args}
        count={inbox.count}
        notifications={inbox.items}
        onMarkRead={inbox.read}
        onMarkAllRead={inbox.readAll}
        timeOptions={{ ...STORY_TIME, now: Date.parse(STORY_NOW) + tick * 3000 + 1000 }}
      />
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await waitFor(() => expect(bellIn(canvas, /^Notifications, 4 unread$/)).toBeInTheDocument(), {
      timeout: 5000,
    })
  },
}
