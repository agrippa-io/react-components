import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Box, Button, CircularProgress, Divider, Typography } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'

import type { ChatMessageView, ChatPerson, ChatReadPositionView } from '../chat.types'
import { buildMessageRows, formatDayLabel, type ChatRow } from '../chat.utils'
import { MessageItem } from './MessageItem'
import { computeVirtualRange } from './virtual'

export interface MessageListProps {
  /** The conversation's messages, in any order: they are shown by `seq`, pending sends last. */
  messages: ChatMessageView[]
  /** Members, for names, avatars, mentions and read markers. */
  people?: ChatPerson[]
  /** The viewer: their messages are labelled `You` and their mentions stand out. */
  currentUserId?: string
  /** The viewer's read position: a `New messages` line goes above the first unread message. */
  lastReadSeq?: number
  /** Other members' read positions, shown as `Seen by` under the last message each has read. */
  readPositions?: ChatReadPositionView[]
  /** Whether there is history before the first message. */
  hasOlder?: boolean
  /** A page of older messages is being fetched. */
  loadingOlder?: boolean
  /** Asked for when the viewer scrolls near the top, or the list does not fill its height. */
  onLoadOlder?: () => void
  /** Resend a failed message with its `clientMessageId`. */
  onRetry?: (message: ChatMessageView) => void
  /** Drop a failed message. */
  onDiscard?: (message: ChatMessageView) => void
  /** The first page is loading. */
  loading?: boolean
  /** Shown when there are no messages. */
  emptyState?: React.ReactNode
  /** The list's height. Default 480. */
  height?: number | string
  /** A row's height before it is measured. Default 56. */
  estimatedRowHeight?: number
  /** Pixels rendered beyond the viewport. Default 600. */
  overscan?: number
  /** How close to the top, in pixels, asks for older messages. Default 200. */
  loadOlderThreshold?: number
  timeZone?: string
  locale?: string
  /** Today, for the day separators. Default now. */
  now?: Date
  'aria-label'?: string
  sx?: SxProps<Theme>
}

const AT_BOTTOM_PX = 48
const DEFAULT_HEIGHT = 480

type TopRow = { kind: 'top'; key: string; state: 'loading' | 'start' }
type Row = ChatRow | TopRow

/**
 * A conversation's messages (chat-1 6.3): virtual scrolling over measured rows,
 * older pages on scroll up with the viewport held in place, day separators, the
 * unread line, edited and deleted marks, read markers, and pending and failed
 * sends with retry. It follows new messages while the viewer is at the bottom.
 */
export const MessageList = ({
  messages,
  people = [],
  currentUserId,
  lastReadSeq,
  readPositions,
  hasOlder = false,
  loadingOlder = false,
  onLoadOlder,
  onRetry,
  onDiscard,
  loading = false,
  emptyState = 'No messages yet. Say hello.',
  height = DEFAULT_HEIGHT,
  estimatedRowHeight = 56,
  overscan = 600,
  loadOlderThreshold = 200,
  timeZone,
  locale,
  now,
  'aria-label': ariaLabel = 'Messages',
  sx,
}: MessageListProps) => {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const sizesRef = useRef(new Map<string, number>())
  const [measureVersion, setMeasureVersion] = useState(0)
  const [scrollTop, setScrollTop] = useState(0)
  const [viewport, setViewport] = useState(typeof height === 'number' ? height : DEFAULT_HEIGHT)
  const [atBottom, setAtBottom] = useState(true)

  const atBottomRef = useRef(true)
  const anchorRef = useRef<{ key: string; delta: number } | null>(null)
  const loadRequestedRef = useRef(false)
  const lastKeyRef = useRef<string | undefined>(undefined)

  const peopleById = useMemo(() => new Map(people.map((p) => [p.id, p])), [people])

  const rows = useMemo<Row[]>(() => {
    const built: Row[] = buildMessageRows(messages, {
      currentUserId,
      lastReadSeq,
      readPositions,
      timeZone,
    })
    if (messages.length === 0) return built
    if (loadingOlder) return [{ kind: 'top', key: 'top:loading', state: 'loading' }, ...built]
    if (!hasOlder) return [{ kind: 'top', key: 'top:start', state: 'start' }, ...built]
    return built
  }, [messages, currentUserId, lastReadSeq, readPositions, timeZone, loadingOlder, hasOlder])

  const sizes = useMemo(
    () => rows.map((row) => sizesRef.current.get(row.key) || estimatedRowHeight),
    [rows, measureVersion, estimatedRowHeight],
  )
  const range = computeVirtualRange({ sizes, scrollTop, viewportHeight: viewport, overscan })

  // Measuring: each rendered row reports its height; a change re-lays the list out.
  const observerRef = useRef<ResizeObserver | null>(null)
  const measure = useCallback((key: string, el: HTMLElement) => {
    const size = el.getBoundingClientRect().height
    if (size > 0 && sizesRef.current.get(key) !== size) {
      sizesRef.current.set(key, size)
      setMeasureVersion((v) => v + 1)
    }
  }, [])
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return
    observerRef.current = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const key = (entry.target as HTMLElement).dataset.rowKey
        if (key) measure(key, entry.target as HTMLElement)
      }
    })
    return () => observerRef.current?.disconnect()
  }, [measure])
  const rowRef = useCallback(
    (key: string) => (el: HTMLElement | null) => {
      if (!el) return
      measure(key, el)
      observerRef.current?.observe(el)
    },
    [measure],
  )

  const requestOlder = useCallback(() => {
    if (!onLoadOlder || !hasOlder || loadingOlder || loadRequestedRef.current) return
    loadRequestedRef.current = true
    onLoadOlder()
  }, [onLoadOlder, hasOlder, loadingOlder])

  // A new page (or the end of a fetch) allows the next request.
  useEffect(() => {
    if (!loadingOlder) loadRequestedRef.current = false
  }, [loadingOlder, messages.length])

  const recordAnchor = (top: number) => {
    const first = computeVirtualRange({ sizes, scrollTop: top, viewportHeight: 0, overscan: 0 })
    const row = rows[first.start]
    anchorRef.current = row ? { key: row.key, delta: first.offsets[first.start] - top } : null
  }

  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget
    const top = el.scrollTop
    const bottom = el.scrollHeight - top - (el.clientHeight || viewport) < AT_BOTTOM_PX
    atBottomRef.current = bottom
    setAtBottom(bottom)
    setScrollTop(top)
    recordAnchor(top)
    if (top < loadOlderThreshold) requestOlder()
  }

  const scrollTo = (top: number) => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollTop = top
    setScrollTop(top)
  }

  const scrollToBottom = () => {
    atBottomRef.current = true
    setAtBottom(true)
    scrollTo(range.total)
  }

  // Keep the viewport where it was when rows are added above it or re-measured,
  // and follow the newest message while at the bottom (or after the viewer sends).
  useLayoutEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    if (el.clientHeight && el.clientHeight !== viewport) setViewport(el.clientHeight)

    const last = rows[rows.length - 1]
    const appendedOwn =
      last?.key !== lastKeyRef.current &&
      last?.kind === 'message' &&
      last.message.authorId === currentUserId &&
      lastKeyRef.current !== undefined
    lastKeyRef.current = last?.key

    if (atBottomRef.current || appendedOwn) {
      atBottomRef.current = true
      if (!atBottom) setAtBottom(true)
      if (el.scrollTop !== range.total) scrollTo(range.total)
      return
    }
    const anchor = anchorRef.current
    if (!anchor) return
    const index = rows.findIndex((row) => row.key === anchor.key)
    if (index < 0) return
    const top = range.offsets[index] - anchor.delta
    if (Math.abs(top - el.scrollTop) >= 1) scrollTo(top)
  }, [rows, range.total])

  // Fill the viewport: a first page shorter than the list asks for the next one.
  useEffect(() => {
    if (!loading && messages.length > 0 && range.total < viewport) requestOlder()
  }, [loading, messages.length, range.total, viewport, requestOlder])

  const renderRow = (row: Row) => {
    switch (row.kind) {
      case 'top':
        return row.state === 'loading' ? (
          <Box
            sx={{ display: 'flex', justifyContent: 'center', py: 1.5 }}
            role="status"
            aria-label="Loading older messages"
          >
            <CircularProgress size={20} />
          </Box>
        ) : (
          <Typography
            variant="caption"
            color="text.secondary"
            component="p"
            sx={{ textAlign: 'center', py: 1.5 }}
          >
            This is the start of the conversation.
          </Typography>
        )
      case 'day':
        return (
          <Divider sx={{ px: 2, py: 1 }} role="separator">
            <Typography variant="caption" color="text.secondary" component="h4">
              {formatDayLabel(row.dayKey, { now, timeZone, locale })}
            </Typography>
          </Divider>
        )
      case 'unread':
        return (
          <Divider
            textAlign="right"
            role="separator"
            data-testid="unread-marker"
            sx={{ px: 2, py: 0.5, '&::before, &::after': { borderColor: 'error.main' } }}
          >
            <Typography variant="caption" color="error" component="span">
              New messages
            </Typography>
          </Divider>
        )
      case 'message':
        return (
          <MessageItem
            message={row.message}
            author={peopleById.get(row.message.authorId)}
            people={people}
            currentUserId={currentUserId}
            showHeader={row.showHeader}
            readBy={row.readBy.map((id) => peopleById.get(id)?.name ?? 'Unknown member')}
            onRetry={onRetry}
            onDiscard={onDiscard}
            timeZone={timeZone}
            locale={locale}
          />
        )
    }
  }

  const empty = !loading && messages.length === 0

  return (
    <Box sx={{ position: 'relative', height, ...sx }}>
      <Box
        ref={scrollerRef}
        role="log"
        aria-label={ariaLabel}
        aria-busy={loading || loadingOlder || undefined}
        aria-live="polite"
        tabIndex={0}
        onScroll={onScroll}
        sx={{ height: '100%', overflowY: 'auto', overflowAnchor: 'none' }}
      >
        {loading ? (
          <Box
            sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}
          >
            <CircularProgress aria-label="Loading messages" />
          </Box>
        ) : empty ? (
          <Box
            sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}
          >
            <Typography variant="body2" color="text.secondary">
              {emptyState}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ pt: `${range.before}px`, pb: `${range.after}px` }}>
            {rows.slice(range.start, range.end).map((row) => (
              <div key={row.key} ref={rowRef(row.key)} data-row-key={row.key}>
                {renderRow(row)}
              </div>
            ))}
          </Box>
        )}
      </Box>
      {!atBottom && !empty && !loading && (
        <Button
          size="small"
          variant="contained"
          onClick={scrollToBottom}
          sx={{ position: 'absolute', right: 16, bottom: 16, borderRadius: 4 }}
        >
          Jump to latest
        </Button>
      )}
    </Box>
  )
}
