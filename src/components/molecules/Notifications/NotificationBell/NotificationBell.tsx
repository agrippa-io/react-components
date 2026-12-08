import React, { useId, useState } from 'react'
import { Badge, Box, Button, Divider, IconButton, Popover, Typography } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'

import { BellIcon } from '../notifications.icons'
import { NotificationList } from '../NotificationList'
import {
  bellLabel,
  formatBadgeCount,
  isUnread,
  latestNotifications,
  type NotificationItem,
  type NotificationTimeOptions,
} from '../notifications.utils'

export interface NotificationBellProps<T extends NotificationItem = NotificationItem> {
  /** The unread count: the service's (`GET …/unread-count`, `notify.*` `count`), not the rows'. */
  count: number
  /** The latest notifications; the popover shows the newest `maxItems` of them. */
  notifications: readonly T[]
  /** How many rows the popover shows. */
  maxItems?: number
  /** A row was clicked, with where it points. The popover closes. */
  onOpen?: (notification: T, href: string | null) => void
  /** Shows a mark-read button on each unread row. */
  onMarkRead?: (notification: T) => void
  /** Opening an unread row also marks it read (with `onMarkRead`). Default true. */
  markReadOnOpen?: boolean
  /** Shows `Mark all as read` in the header while anything is unread. */
  onMarkAllRead?: () => void
  /** Shows `View all` in the footer: a link with `viewAllHref`, a button with `onViewAll`. */
  viewAllHref?: string
  onViewAll?: () => void
  /** Controls the popover; leave out to let the bell keep it. */
  open?: boolean
  /** The popover opened or closed (refetch the latest rows on open). */
  onOpenChange?: (open: boolean) => void
  loading?: boolean
  error?: React.ReactNode
  onRetry?: () => void
  emptyMessage?: React.ReactNode
  /** The popover's heading and the bell's accessible name. */
  title?: string
  timeOptions?: NotificationTimeOptions
  /** The popover's width in pixels. */
  width?: number
  sx?: SxProps<Theme>
}

/**
 * The header bell (notifications-live-1 3.2, D6): a count badge (`99+` above
 * 99) and a popover with the latest notifications, `Mark all as read` and
 * `View all`. It shows what it is given, so the app feeds `count` and
 * `notifications` from the API and from `notify.created`, `notify.read` and
 * `notify.read_all`, and the badge moves live.
 */
export const NotificationBell = <T extends NotificationItem>({
  count,
  notifications,
  maxItems = 5,
  onOpen,
  onMarkRead,
  markReadOnOpen = true,
  onMarkAllRead,
  viewAllHref,
  onViewAll,
  open: openProp,
  onOpenChange,
  loading = false,
  error,
  onRetry,
  emptyMessage = 'You are all caught up',
  title = 'Notifications',
  timeOptions,
  width = 380,
  sx,
}: NotificationBellProps<T>) => {
  // State, not a ref, so a bell rendered open finds its anchor on the next render.
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null)
  const [openState, setOpenState] = useState(false)
  const open = openProp ?? openState
  const popoverId = useId()
  const headingId = useId()

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const rows = latestNotifications(notifications, maxItems)
  const badge = formatBadgeCount(count)
  const anyUnread = count > 0 || rows.some(isUnread)

  const handleOpen = (n: T, href: string | null) => {
    if (markReadOnOpen && onMarkRead && isUnread(n)) onMarkRead(n)
    onOpen?.(n, href)
    setOpen(false)
  }

  return (
    <>
      <IconButton
        ref={setAnchorEl}
        aria-label={bellLabel(count, title)}
        aria-haspopup="dialog"
        aria-expanded={open ? 'true' : 'false'}
        aria-controls={open ? popoverId : undefined}
        onClick={() => setOpen(!open)}
        sx={sx}
      >
        <Badge
          badgeContent={badge}
          color="error"
          invisible={!badge}
          slotProps={{ badge: { 'data-testid': 'notification-count' } as object }}
        >
          <BellIcon />
        </Badge>
      </IconButton>
      <Box component="span" aria-live="polite" sx={visuallyHidden}>
        {badge ? `${badge} unread notifications` : ''}
      </Box>
      <Popover
        id={popoverId}
        open={open && anchorEl !== null}
        anchorEl={anchorEl}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-labelledby': headingId,
            sx: { width, maxWidth: 'calc(100vw - 32px)' },
          } as object,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2,
            py: 1.25,
          }}
        >
          <Typography id={headingId} variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          {onMarkAllRead && (
            <Button size="small" onClick={onMarkAllRead} disabled={!anyUnread || loading}>
              Mark all as read
            </Button>
          )}
        </Box>
        <Divider />
        <NotificationList
          notifications={rows}
          onOpen={handleOpen}
          onMarkRead={onMarkRead}
          loading={loading}
          error={error}
          onRetry={onRetry}
          emptyMessage={emptyMessage}
          timeOptions={timeOptions}
          dense
          aria-label={`Latest ${title.toLowerCase()}`}
          sx={{ maxHeight: 420, overflowY: 'auto' }}
        />
        {(viewAllHref || onViewAll) && (
          <>
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 0.75 }}>
              {viewAllHref ? (
                <Button size="small" href={viewAllHref} onClick={() => setOpen(false)}>
                  View all
                </Button>
              ) : (
                <Button
                  size="small"
                  onClick={() => {
                    onViewAll?.()
                    setOpen(false)
                  }}
                >
                  View all
                </Button>
              )}
            </Box>
          </>
        )}
      </Popover>
    </>
  )
}

const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  p: 0,
  m: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const
