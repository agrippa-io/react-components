import React from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { ThemeProvider, createTheme, getContrastRatio, hexToRgb } from '@mui/material/styles'

import { MessageList, type MessageListProps } from './MessageList'
import { formatReaders } from './MessageItem'
import { ME, conversation, makeMessages, people } from '../storybook/chat.fixtures'

const base: Omit<MessageListProps, 'messages'> = {
  people,
  currentUserId: ME,
  now: new Date('2026-12-06T16:00:00Z'),
  timeZone: 'UTC',
  locale: 'en-US',
  height: 480,
}

const setScroll = (el: HTMLElement, { top, height }: { top: number; height: number }) => {
  Object.defineProperty(el, 'scrollHeight', { configurable: true, get: () => height })
  Object.defineProperty(el, 'clientHeight', { configurable: true, get: () => 480 })
  el.scrollTop = top
  fireEvent.scroll(el)
}

/** A theme colour as the browser reports it in a computed style. */
const toCss = (color: string) => (color.startsWith('#') ? hexToRgb(color) : color)

describe('MessageList', () => {
  it('shows day separators, authors, edited and deleted messages and mentions', () => {
    render(<MessageList {...base} messages={conversation} />)
    const separators = screen.getAllByRole('heading', { level: 4 }).map((h) => h.textContent)
    expect(separators).toEqual(['Friday, December 4', 'Yesterday', 'Today'])
    expect(screen.getAllByText('Grace Hopper')).toHaveLength(2)
    expect(screen.getAllByText('You')).toHaveLength(2)
    expect(screen.getByText('(edited)')).toHaveAttribute('title', 'Edited 9:06 AM')
    expect(screen.getByText('This message was deleted')).toBeInTheDocument()
    expect(screen.queryByText('Wrong channel, sorry.')).not.toBeInTheDocument()
    const mentions = document.querySelectorAll('[data-mention]')
    expect([...mentions].map((m) => m.textContent)).toEqual(['@Ada Lovelace', '@Alan Turing'])
    expect(screen.getByText('This is the start of the conversation.')).toBeInTheDocument()
    expect(screen.getByLabelText('Grace Hopper at 9:02 AM')).toHaveAttribute('data-seq', '1')
  })

  it('shows pending and failed sends, with retry and discard', () => {
    const onRetry = vi.fn()
    const onDiscard = vi.fn()
    render(
      <MessageList {...base} messages={conversation} onRetry={onRetry} onDiscard={onDiscard} />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Sending…')
    const failed = screen.getByRole('alert')
    expect(failed).toHaveTextContent('Not sent: you are offline')
    fireEvent.click(within(failed).getByRole('button', { name: 'Retry' }))
    fireEvent.click(within(failed).getByRole('button', { name: 'Discard' }))
    expect(onRetry).toHaveBeenCalledWith(expect.objectContaining({ clientMessageId: 'c-failed' }))
    expect(onDiscard).toHaveBeenCalledWith(expect.objectContaining({ clientMessageId: 'c-failed' }))
  })

  it('says a failed send was not sent when there is no error, and hides missing actions', () => {
    render(
      <MessageList
        {...base}
        messages={[{ ...conversation[0], status: 'failed', authorId: 'u-gone' }]}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent(/^Not sent$/)
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument()
    expect(screen.getByText('Unknown member')).toBeInTheDocument()
  })

  it('puts the unread line above the first unread message', () => {
    render(<MessageList {...base} messages={conversation} lastReadSeq={3} />)
    const marker = screen.getByTestId('unread-marker')
    expect(marker).toHaveTextContent('New messages')
    const rows = [...document.querySelectorAll('[data-row-key]')].map((r) =>
      r.getAttribute('data-row-key'),
    )
    expect(rows.indexOf('unread')).toBe(rows.indexOf('c-4') - 1)
  })

  it('shows who has read up to each message', () => {
    render(
      <MessageList
        {...base}
        messages={conversation.slice(0, 5)}
        readPositions={[
          { userId: 'u-alan', lastReadSeq: 5 },
          { userId: 'u-katherine', lastReadSeq: 5 },
          { userId: 'u-unknown', lastReadSeq: 1 },
        ]}
      />,
    )
    const markers = screen.getAllByTestId('read-marker').map((m) => m.textContent)
    expect(markers).toEqual(['Seen by Unknown member', 'Seen by Alan Turing and Katherine Johnson'])
  })

  it('renders only the rows in view and starts at the newest message', () => {
    render(<MessageList {...base} messages={makeMessages({ count: 2000 })} />)
    const articles = screen.getAllByRole('article')
    expect(articles.length).toBeLessThan(40)
    expect(articles[articles.length - 1]).toHaveAttribute('data-seq', '2000')
    expect(screen.queryByText('This is the start of the conversation.')).not.toBeInTheDocument()
  })

  it('asks for older messages near the top, once per page', () => {
    const onLoadOlder = vi.fn()
    const messages = makeMessages({ count: 200, firstSeq: 41 })
    const { rerender } = render(
      <MessageList {...base} messages={messages} hasOlder onLoadOlder={onLoadOlder} />,
    )
    const log = screen.getByRole('log', { name: 'Messages' })
    setScroll(log, { top: 100, height: 12000 })
    setScroll(log, { top: 90, height: 12000 })
    expect(onLoadOlder).toHaveBeenCalledTimes(1)

    rerender(
      <MessageList {...base} messages={messages} hasOlder loadingOlder onLoadOlder={onLoadOlder} />,
    )
    expect(log).toHaveAttribute('aria-busy', 'true')
    setScroll(log, { top: 80, height: 12000 })
    expect(onLoadOlder).toHaveBeenCalledTimes(1)

    rerender(
      <MessageList
        {...base}
        messages={[...makeMessages({ count: 40 }), ...messages]}
        hasOlder={false}
        onLoadOlder={onLoadOlder}
      />,
    )
    setScroll(log, { top: 10, height: 15000 })
    expect(onLoadOlder).toHaveBeenCalledTimes(1)
  })

  it('shows a spinner row while older messages load', () => {
    render(<MessageList {...base} messages={conversation.slice(0, 2)} hasOlder loadingOlder />)
    expect(screen.getByRole('status', { name: 'Loading older messages' })).toBeInTheDocument()
  })

  it('asks for older messages when the first page does not fill the list', () => {
    const onLoadOlder = vi.fn()
    render(
      <MessageList
        {...base}
        messages={conversation.slice(0, 2)}
        hasOlder
        onLoadOlder={onLoadOlder}
      />,
    )
    expect(onLoadOlder).toHaveBeenCalledTimes(1)
  })

  it('holds the viewport in place when older messages are added above it', () => {
    const messages = makeMessages({ count: 200, firstSeq: 101, days: 1 })
    const { rerender } = render(<MessageList {...base} messages={messages} hasOlder />)
    const log = screen.getByRole('log')
    setScroll(log, { top: 2000, height: 12000 })
    expect(screen.getByRole('button', { name: 'Jump to latest' })).toBeInTheDocument()

    const older = makeMessages({
      count: 100,
      firstSeq: 1,
      days: 1,
      end: new Date(new Date(messages[0].createdAt).getTime() - 60000),
    })
    rerender(<MessageList {...base} messages={[...older, ...messages]} hasOlder />)
    const shift = log.scrollTop - 2000
    expect(shift).toBeGreaterThanOrEqual(100 * 56)
    expect(shift % 56).toBe(0)
  })

  it('jumps to the latest message, and follows the viewer’s own send', () => {
    const messages = makeMessages({ count: 200, days: 1 })
    const { rerender } = render(<MessageList {...base} messages={messages} />)
    const log = screen.getByRole('log')
    setScroll(log, { top: 1000, height: 12000 })
    fireEvent.click(screen.getByRole('button', { name: 'Jump to latest' }))
    expect(screen.queryByRole('button', { name: 'Jump to latest' })).not.toBeInTheDocument()
    expect(log.scrollTop).toBeGreaterThan(1000)

    setScroll(log, { top: 500, height: 12000 })
    rerender(
      <MessageList
        {...base}
        messages={[
          ...messages,
          {
            clientMessageId: 'mine',
            authorId: ME,
            body: 'hello',
            createdAt: '2026-12-06T16:01:00Z',
            status: 'pending',
          },
        ]}
      />,
    )
    expect(screen.queryByRole('button', { name: 'Jump to latest' })).not.toBeInTheDocument()
    expect(screen.getByText('hello')).toBeInTheDocument()
  })

  it('measures rows and re-lays out when they resize', () => {
    const observed: Element[] = []
    let notify: ResizeObserverCallback = () => undefined
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: ResizeObserverCallback) {
          notify = cb
        }
        observe(el: Element) {
          observed.push(el)
        }
        disconnect() {
          return undefined
        }
      },
    )
    const rect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({ height: 80 } as DOMRect)
    try {
      const { unmount } = render(<MessageList {...base} messages={conversation} overscan={5000} />)
      expect(observed.length).toBeGreaterThan(0)
      rect.mockReturnValue({ height: 120 } as DOMRect)
      act(() => {
        notify(
          [
            { target: observed[0] } as unknown as ResizeObserverEntry,
            { target: document.body } as unknown as ResizeObserverEntry,
          ],
          {} as ResizeObserver,
        )
      })
      expect(screen.getAllByRole('article')).toHaveLength(conversation.length)
      unmount()
    } finally {
      rect.mockRestore()
      vi.unstubAllGlobals()
    }
  })

  it('shows the loading and empty states', () => {
    const { rerender } = render(<MessageList {...base} messages={[]} loading />)
    expect(screen.getByLabelText('Loading messages')).toBeInTheDocument()
    rerender(<MessageList {...base} messages={[]} />)
    expect(screen.getByText('No messages yet. Say hello.')).toBeInTheDocument()
    rerender(<MessageList {...base} messages={[]} emptyState="Nothing here" height="60vh" />)
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
  })
})

describe('formatReaders', () => {
  it('lists up to three names, then counts the rest', () => {
    expect(formatReaders([])).toBe('')
    expect(formatReaders(['A'])).toBe('A')
    expect(formatReaders(['A', 'B'])).toBe('A and B')
    expect(formatReaders(['A', 'B', 'C'])).toBe('A, B and C')
    expect(formatReaders(['A', 'B', 'C', 'D', 'E'])).toBe('A, B and 3 others')
  })
})

describe('MessageList avatars', () => {
  it.each(['light', 'dark'] as const)(
    'gives avatar initials WCAG AA contrast in %s mode',
    (mode) => {
      const theme = createTheme({ palette: { mode } })
      render(
        <ThemeProvider theme={theme}>
          <MessageList {...base} messages={conversation} />
        </ThemeProvider>,
      )
      const avatar = screen.getAllByText('GH')[0].closest('.MuiAvatar-root') as HTMLElement
      const style = getComputedStyle(avatar)
      expect(style.backgroundColor).toBe(toCss(theme.palette.primary.main))
      expect(style.color).toBe(toCss(theme.palette.primary.contrastText))
      expect(
        getContrastRatio(theme.palette.primary.main, theme.palette.primary.contrastText),
      ).toBeGreaterThanOrEqual(4.5)
    },
  )
})
