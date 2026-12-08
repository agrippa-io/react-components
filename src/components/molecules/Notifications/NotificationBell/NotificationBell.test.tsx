import React, { useState } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'

import { NotificationBell } from './NotificationBell'
import { NOTIFICATIONS, STORY_TIME, UNREAD_COUNT } from '../storybook/notifications.fixtures'

// While the popover is open the rest of the page is aria-hidden, so look there too.
const bell = (name: string | RegExp) => screen.getByRole('button', { name, hidden: true })

describe('NotificationBell', () => {
  it('shows the count on the badge and in its name', () => {
    const { rerender } = render(
      <NotificationBell count={UNREAD_COUNT} notifications={NOTIFICATIONS} />,
    )
    expect(bell('Notifications, 5 unread')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByTestId('notification-count')).toHaveTextContent('5')
    expect(screen.getByText('5 unread notifications')).toBeInTheDocument()

    rerender(<NotificationBell count={140} notifications={NOTIFICATIONS} />)
    expect(screen.getByTestId('notification-count')).toHaveTextContent('99+')

    rerender(<NotificationBell count={0} notifications={NOTIFICATIONS} title="Alerts" />)
    expect(bell('Alerts')).toBeInTheDocument()
    expect(screen.getByTestId('notification-count')).toHaveClass('MuiBadge-invisible')
  })

  it('opens a popover with the newest rows and closes again', () => {
    const onOpenChange = vi.fn()
    render(
      <NotificationBell
        count={UNREAD_COUNT}
        notifications={[...NOTIFICATIONS].reverse()}
        timeOptions={STORY_TIME}
        maxItems={3}
        onOpenChange={onOpenChange}
      />,
    )
    fireEvent.click(bell(/^Notifications/))
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    const dialog = screen.getByRole('dialog', { name: 'Notifications' })
    expect(bell(/^Notifications, 5/)).toHaveAttribute('aria-expanded', 'true')
    const rows = within(dialog).getAllByRole('listitem')
    expect(rows.map((r) => r.getAttribute('data-notification-id'))).toEqual(['n-10', 'n-9', 'n-8'])
    expect(
      within(dialog).queryByRole('button', { name: 'Mark all as read' }),
    ).not.toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: 'View all' })).not.toBeInTheDocument()

    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('marks one read, opens one (marking it read and closing), and marks all read', () => {
    const onMarkRead = vi.fn()
    const onOpen = vi.fn()
    const onMarkAllRead = vi.fn()
    render(
      <NotificationBell
        count={UNREAD_COUNT}
        notifications={NOTIFICATIONS}
        timeOptions={STORY_TIME}
        onMarkRead={onMarkRead}
        onOpen={onOpen}
        onMarkAllRead={onMarkAllRead}
      />,
    )
    fireEvent.click(bell(/^Notifications/))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Mark Invoice INV-1030 paid as read' }),
    )
    expect(onMarkRead).toHaveBeenCalledWith(NOTIFICATIONS[0])
    fireEvent.click(within(dialog).getByRole('button', { name: 'Mark all as read' }))
    expect(onMarkAllRead).toHaveBeenCalled()

    fireEvent.click(within(dialog).getByRole('button', { name: /^Ada Lovelace mentioned you/ }))
    expect(onMarkRead).toHaveBeenLastCalledWith(NOTIFICATIONS[1])
    expect(onOpen).toHaveBeenCalledWith(NOTIFICATIONS[1], '/chat/release')
    expect(bell(/^Notifications/)).toHaveAttribute('aria-expanded', 'false')
  })

  it('does not mark a read row, or any row with markReadOnOpen off, when opened', () => {
    const onMarkRead = vi.fn()
    const onOpen = vi.fn()
    const read = { ...NOTIFICATIONS[5] }
    const { rerender } = render(
      <NotificationBell
        count={0}
        notifications={[read]}
        open
        onMarkRead={onMarkRead}
        onOpen={onOpen}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: /^What is new this month/ }))
    expect(onOpen).toHaveBeenCalledWith(read, 'https://agrippa.io/blog/2026-12')
    expect(onMarkRead).not.toHaveBeenCalled()

    rerender(
      <NotificationBell
        count={1}
        notifications={[NOTIFICATIONS[0]]}
        open
        markReadOnOpen={false}
        onMarkRead={onMarkRead}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: /^Invoice INV-1030 paid/ }))
    expect(onMarkRead).not.toHaveBeenCalled()
  })

  it('is controlled by open', () => {
    const Controlled = () => {
      const [open, setOpen] = useState(true)
      return (
        <>
          <span data-testid="state">{String(open)}</span>
          <NotificationBell
            count={1}
            notifications={NOTIFICATIONS}
            open={open}
            onOpenChange={setOpen}
          />
        </>
      )
    }
    render(<Controlled />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.click(bell(/^Notifications/))
    expect(screen.getByTestId('state')).toHaveTextContent('false')
  })

  it('disables Mark all as read when nothing is unread or while loading', () => {
    const read = NOTIFICATIONS.map((n) => ({ ...n, readAt: n.readAt ?? n.createdAt }))
    const { rerender } = render(
      <NotificationBell count={0} notifications={read} open onMarkAllRead={vi.fn()} />,
    )
    expect(screen.getByRole('button', { name: 'Mark all as read' })).toBeDisabled()
    rerender(
      <NotificationBell count={0} notifications={NOTIFICATIONS} open onMarkAllRead={vi.fn()} />,
    )
    expect(screen.getByRole('button', { name: 'Mark all as read' })).toBeEnabled()
    rerender(<NotificationBell count={3} notifications={[]} open loading onMarkAllRead={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Mark all as read' })).toBeDisabled()
    expect(screen.getByLabelText('Latest notifications: loading')).toBeInTheDocument()
  })

  it('shows failed and empty states', () => {
    const onRetry = vi.fn()
    const { rerender } = render(
      <NotificationBell
        count={0}
        notifications={[]}
        open
        error="Could not load."
        onRetry={onRetry}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
    rerender(<NotificationBell count={0} notifications={[]} open />)
    expect(screen.getByText('You are all caught up')).toBeInTheDocument()
  })

  it('links View all with an href, or calls onViewAll, and closes', () => {
    const onViewAll = vi.fn()
    const onOpenChange = vi.fn()
    const { rerender } = render(
      <NotificationBell
        count={1}
        notifications={NOTIFICATIONS}
        open
        viewAllHref="/inbox"
        onOpenChange={onOpenChange}
      />,
    )
    const link = screen.getByRole('link', { name: 'View all' })
    expect(link).toHaveAttribute('href', '/inbox')
    link.addEventListener('click', (e) => e.preventDefault())
    fireEvent.click(link)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)

    rerender(
      <NotificationBell
        count={1}
        notifications={NOTIFICATIONS}
        open
        onViewAll={onViewAll}
        onOpenChange={onOpenChange}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'View all' }))
    expect(onViewAll).toHaveBeenCalled()
  })

  it('moves the badge live as the count changes', () => {
    const { rerender } = render(<NotificationBell count={1} notifications={NOTIFICATIONS} />)
    act(() => rerender(<NotificationBell count={2} notifications={NOTIFICATIONS} />))
    expect(bell('Notifications, 2 unread')).toBeInTheDocument()
    expect(screen.getByText('2 unread notifications')).toBeInTheDocument()
    act(() => rerender(<NotificationBell count={0} notifications={NOTIFICATIONS} />))
    expect(bell('Notifications')).toBeInTheDocument()
  })
})
