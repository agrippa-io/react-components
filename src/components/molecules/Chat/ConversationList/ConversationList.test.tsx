import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { ThemeProvider, createTheme, getContrastRatio, hexToRgb } from '@mui/material/styles'

import { ConversationList } from './ConversationList'
import { CONVERSATIONS, STORY_TIME } from './storybook/conversations.fixtures'

const rowOf = (name: RegExp) => screen.getByRole('button', { name })

/** A theme colour as the browser reports it in a computed style. */
const toCss = (color: string) => (color.startsWith('#') ? hexToRgb(color) : color)

describe('ConversationList', () => {
  it('shows each conversation with its last message, time and badges', () => {
    render(<ConversationList conversations={CONVERSATIONS} timeOptions={STORY_TIME} />)
    expect(screen.getByRole('list', { name: 'Conversations' })).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(6)

    const grace = rowOf(/^Grace Hopper, online, 2 unread$/)
    expect(
      within(grace).getByText('Fixed in the next build, re-running the pipeline.'),
    ).toBeInTheDocument()
    expect(within(grace).getByText('2:58 PM')).toBeInTheDocument()
    expect(within(grace).getByTestId('unread-badge')).toHaveTextContent('2')
    expect(grace.querySelector('[data-presence="online"]')).not.toBeNull()

    const release = rowOf(/^Release crew, group, 5 unread, 1 mention$/)
    expect(
      within(release).getByText('Ada: @Linus the invoice run finished, totals match the ledger.'),
    ).toBeInTheDocument()
    expect(within(release).getByTestId('mention-badge')).toHaveTextContent('@')
    expect(within(release).getByText('3 online')).toBeInTheDocument()

    const channel = rowOf(/^announcements, channel, 12 unread, muted$/)
    expect(within(channel).getByText('# announcements')).toBeInTheDocument()
    expect(within(channel).getByText('Yesterday')).toBeInTheDocument()
    expect(within(channel).getByText('2 online · Muted')).toBeInTheDocument()
    expect(within(channel).getByTestId('unread-badge')).toHaveAttribute('data-muted', 'true')
    expect(within(channel).queryByTestId('mention-badge')).not.toBeInTheDocument()

    const linus = rowOf(/^Linus Torvalds, offline$/)
    expect(within(linus).getByText('You: Ship it.')).toBeInTheDocument()
    expect(within(linus).getByText('Wed')).toBeInTheDocument()
    expect(within(linus).queryByTestId('unread-badge')).not.toBeInTheDocument()
    expect(linus.querySelector('[data-presence="offline"]')).not.toBeNull()

    const archived = rowOf(/^Q3 launch, group, archived$/)
    expect(within(archived).getByText('Message deleted')).toBeInTheDocument()
    expect(within(archived).getByText('Oct 14')).toBeInTheDocument()
    expect(within(archived).getByText('Archived')).toBeInTheDocument()

    const empty = rowOf(/^Design review, group$/)
    expect(within(empty).getByText('No messages yet')).toBeInTheDocument()
    expect(within(empty).getByText('DR')).toBeInTheDocument()
  })

  it('caps the unread badge at 99+', () => {
    render(
      <ConversationList
        conversations={[{ ...CONVERSATIONS[0], unread: 140 }]}
        timeOptions={STORY_TIME}
      />,
    )
    expect(screen.getByTestId('unread-badge')).toHaveTextContent('99+')
  })

  it('shows a direct conversation without presence as a plain avatar', () => {
    render(
      <ConversationList
        conversations={[{ ...CONVERSATIONS[0], presence: undefined }]}
        timeOptions={STORY_TIME}
      />,
    )
    expect(document.querySelector('[data-presence]')).toBeNull()
    expect(screen.getByText('GH')).toBeInTheDocument()
  })

  it('marks the selected row and reports clicks', () => {
    const onSelect = vi.fn()
    render(
      <ConversationList
        conversations={CONVERSATIONS}
        selectedId="release"
        onSelect={onSelect}
        timeOptions={STORY_TIME}
      />,
    )
    expect(rowOf(/^Release crew/)).toHaveAttribute('aria-current', 'true')
    expect(rowOf(/^Grace Hopper/)).not.toHaveAttribute('aria-current')
    fireEvent.click(rowOf(/^Grace Hopper/))
    expect(onSelect).toHaveBeenCalledWith('direct', CONVERSATIONS[0])
  })

  it('does nothing on click without onSelect', () => {
    render(<ConversationList conversations={CONVERSATIONS} aria-label="Chats" />)
    fireEvent.click(rowOf(/^Grace Hopper/))
    expect(screen.getByRole('list', { name: 'Chats' })).toBeInTheDocument()
  })

  it('loads more pages', () => {
    const onLoadMore = vi.fn()
    const { rerender } = render(
      <ConversationList conversations={CONVERSATIONS} hasMore onLoadMore={onLoadMore} />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Load more' }))
    expect(onLoadMore).toHaveBeenCalledTimes(1)
    rerender(
      <ConversationList
        conversations={CONVERSATIONS}
        hasMore
        loadingMore
        onLoadMore={onLoadMore}
      />,
    )
    expect(screen.getByRole('button', { name: 'Loading…' })).toBeDisabled()
    rerender(<ConversationList conversations={CONVERSATIONS} hasMore />)
    expect(screen.queryByRole('button', { name: /Load more/ })).not.toBeInTheDocument()
  })

  it('shows loading, failed and empty states', () => {
    const onRetry = vi.fn()
    const { rerender } = render(<ConversationList conversations={CONVERSATIONS} loading />)
    expect(screen.getByLabelText('Conversations: loading')).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByRole('list')).not.toBeInTheDocument()

    rerender(
      <ConversationList conversations={CONVERSATIONS} error="Could not load" onRetry={onRetry} />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load')
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledTimes(1)

    rerender(<ConversationList conversations={CONVERSATIONS} error="Could not load" />)
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument()

    rerender(<ConversationList conversations={[]} />)
    expect(screen.getByText('No conversations yet')).toBeInTheDocument()
    rerender(<ConversationList conversations={[]} emptyMessage="Nothing here" />)
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
  })

  it.each(['light', 'dark'] as const)(
    'gives avatar initials WCAG AA contrast in %s mode',
    (mode) => {
      const theme = createTheme({ palette: { mode } })
      render(
        <ThemeProvider theme={theme}>
          <ConversationList
            conversations={[{ ...CONVERSATIONS[0], presence: undefined }]}
            timeOptions={STORY_TIME}
          />
        </ThemeProvider>,
      )
      const avatar = screen.getByText('GH').closest('.MuiAvatar-root') as HTMLElement
      const style = getComputedStyle(avatar)
      expect(style.backgroundColor).toBe(toCss(theme.palette.primary.main))
      expect(style.color).toBe(toCss(theme.palette.primary.contrastText))
      expect(
        getContrastRatio(theme.palette.primary.main, theme.palette.primary.contrastText),
      ).toBeGreaterThanOrEqual(4.5)
    },
  )
})
