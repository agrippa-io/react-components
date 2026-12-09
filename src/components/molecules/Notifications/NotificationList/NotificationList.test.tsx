import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'

import { NotificationList } from './NotificationList'
import { NOTIFICATIONS, STORY_TIME } from '../storybook/notifications.fixtures'

describe('NotificationList', () => {
  it('shows each notification with its body, time and unread dot', () => {
    render(
      <NotificationList notifications={NOTIFICATIONS} timeOptions={STORY_TIME} onOpen={vi.fn()} />,
    )
    expect(screen.getByRole('list', { name: 'Notifications' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(NOTIFICATIONS.length)
    expect(screen.getAllByTestId('unread-dot')).toHaveLength(5)

    const paid = screen.getByRole('button', { name: 'Invoice INV-1030 paid, unread, 2m' })
    expect(within(paid).getByText('Invoice INV-1030 for $375.00 was paid.')).toBeInTheDocument()
    expect(within(paid).getByText('2m')).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Welcome, Grace, unread, 9h' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'What is new this month, Yesterday' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tip: filter your inbox, Wed' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Invoice INV-1003 paid, Nov 23' }),
    ).toBeInTheDocument()

    const read = document.querySelector('[data-notification-id="n-5"]')!
    expect(read).toHaveAttribute('data-unread', 'false')
  })

  it('reports a click with where the row points', () => {
    const onOpen = vi.fn()
    render(
      <NotificationList notifications={NOTIFICATIONS} timeOptions={STORY_TIME} onOpen={onOpen} />,
    )
    fireEvent.click(screen.getByRole('button', { name: /^Ada Lovelace mentioned you/ }))
    expect(onOpen).toHaveBeenCalledWith(NOTIFICATIONS[1], '/chat/release')
    fireEvent.click(screen.getByRole('button', { name: /^Welcome, Grace/ }))
    expect(onOpen).toHaveBeenLastCalledWith(NOTIFICATIONS[4], null)
  })

  it('renders links without onOpen, external ones in a new tab, and no link for a row without one', () => {
    render(<NotificationList notifications={NOTIFICATIONS} timeOptions={STORY_TIME} />)
    expect(screen.getByRole('link', { name: /^Experiment checkout-27 concluded/ })).toHaveAttribute(
      'href',
      '/experiments/checkout-27',
    )
    const external = screen.getByRole('link', { name: /^What is new this month/ })
    expect(external).toHaveAttribute('target', '_blank')
    expect(external).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByRole('link', { name: /^Tip: filter/ })).not.toHaveAttribute('target')
    expect(screen.queryByRole('link', { name: /^Welcome, Grace/ })).not.toBeInTheDocument()
    expect(screen.getByRole('group', { name: /^Welcome, Grace/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /as read$/ })).not.toBeInTheDocument()
  })

  it('offers mark read on unread rows only', () => {
    const onMarkRead = vi.fn()
    render(
      <NotificationList
        notifications={NOTIFICATIONS}
        timeOptions={STORY_TIME}
        onMarkRead={onMarkRead}
      />,
    )
    const buttons = screen.getAllByRole('button', { name: /^Mark .* as read$/ })
    expect(buttons).toHaveLength(5)
    fireEvent.click(
      screen.getByRole('button', { name: 'Mark Payment failed for INV-1028 as read' }),
    )
    expect(onMarkRead).toHaveBeenCalledWith(NOTIFICATIONS[2])
  })

  it('shows rows without a body or time', () => {
    render(
      <NotificationList
        notifications={[{ id: 'x', title: 'Bare', createdAt: 'nope', readAt: null }]}
        dense
      />,
    )
    expect(screen.getByRole('group', { name: 'Bare, unread' })).toBeInTheDocument()
  })

  it('shows loading, failed and empty states', () => {
    const onRetry = vi.fn()
    const { rerender } = render(<NotificationList notifications={[]} loading />)
    expect(screen.getByLabelText('Notifications: loading')).toHaveAttribute('aria-busy', 'true')

    rerender(<NotificationList notifications={[]} error="Could not load." onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load.')
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()

    rerender(<NotificationList notifications={[]} error="Could not load." />)
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument()

    rerender(<NotificationList notifications={[]} />)
    expect(screen.getByText('No notifications yet')).toBeInTheDocument()
    rerender(<NotificationList notifications={[]} emptyMessage="Nothing here" />)
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
  })

  it('loads more pages', () => {
    const onLoadMore = vi.fn()
    const { rerender } = render(
      <NotificationList notifications={NOTIFICATIONS} hasMore onLoadMore={onLoadMore} />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Load more' }))
    expect(onLoadMore).toHaveBeenCalled()
    rerender(
      <NotificationList
        notifications={NOTIFICATIONS}
        hasMore
        loadingMore
        onLoadMore={onLoadMore}
      />,
    )
    expect(screen.getByRole('button', { name: 'Loading…' })).toBeDisabled()
    rerender(<NotificationList notifications={NOTIFICATIONS} hasMore />)
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument()
  })

  it('shows a meta line under the body for the rows that have one', () => {
    const [first, second] = NOTIFICATIONS
    render(
      <NotificationList
        notifications={[first, second]}
        timeOptions={STORY_TIME}
        meta={(n) => (n.id === first.id ? `Invoice paid · This organization` : null)}
      />,
    )
    const metas = screen.getAllByTestId('notification-meta')
    expect(metas).toHaveLength(1)
    expect(metas[0]).toHaveTextContent('Invoice paid · This organization')
    const row = document.querySelector(`[data-notification-id="${first.id}"]`) as HTMLElement
    expect(within(row).getByTestId('notification-meta')).toBe(metas[0])
  })
})
