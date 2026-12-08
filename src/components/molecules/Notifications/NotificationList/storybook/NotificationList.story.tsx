import React, { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'

import { NotificationList } from '../NotificationList'
import { markAllNotificationsRead, markNotificationRead } from '../../notifications.utils'
import { NOTIFICATIONS, STORY_NOW, STORY_TIME } from '../../storybook/notifications.fixtures'

const meta: Meta<typeof NotificationList> = {
  title: 'Components / molecules / Notifications / NotificationList',
  component: NotificationList,
  args: {
    notifications: NOTIFICATIONS,
    timeOptions: STORY_TIME,
    onOpen: fn(),
    onMarkRead: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ width: 480, border: '1px solid #e0e0e0', borderRadius: 8 }}>
        <Story />
      </div>
    ),
  ],
}
export default meta

type Story = StoryObj<typeof NotificationList>

/** Unread and read rows, every template, times from `Just now` to a date. */
export const Default: Story = {}

/** The popover's rows: tighter, the body on one line. */
export const Dense: Story = { args: { dense: true } }

/** Mark a row read: its dot and button go. */
export const Interactive: Story = {
  render: (args) => {
    const [items, setItems] = useState(NOTIFICATIONS)
    return (
      <NotificationList
        {...args}
        notifications={items}
        onMarkRead={(n) => {
          setItems((xs) => markNotificationRead(xs, n.id, STORY_NOW))
          args.onMarkRead?.(n)
        }}
      />
    )
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByTestId('unread-dot')).toHaveLength(5)
    await userEvent.click(canvas.getByRole('button', { name: 'Mark Welcome, Grace as read' }))
    await expect(args.onMarkRead).toHaveBeenCalledWith(expect.objectContaining({ id: 'n-6' }))
    await expect(canvas.getAllByTestId('unread-dot')).toHaveLength(4)
    await expect(
      canvas.queryByRole('button', { name: 'Mark Welcome, Grace as read' }),
    ).not.toBeInTheDocument()
  },
}

/** Without `onOpen` the rows are plain links; the welcome row has none and is not clickable. */
export const AsLinks: Story = { args: { onOpen: undefined } }

export const AllRead: Story = {
  args: { notifications: markAllNotificationsRead(NOTIFICATIONS, STORY_NOW) },
}

export const WithMore: Story = { args: { hasMore: true, onLoadMore: fn() } }

export const LoadingMore: Story = { args: { hasMore: true, loadingMore: true, onLoadMore: fn() } }

export const Loading: Story = { args: { loading: true } }

export const Failed: Story = {
  args: { error: 'Notifications could not be loaded.', onRetry: fn() },
}

export const Empty: Story = {
  args: { notifications: [], emptyMessage: 'No notifications yet.' },
}
