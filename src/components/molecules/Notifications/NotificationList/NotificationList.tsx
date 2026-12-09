import React from 'react'
import {
  Alert,
  Box,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  Skeleton,
  Tooltip,
  Typography,
} from '@mui/material'
import type { SxProps, Theme } from '@mui/material'

import { CheckIcon } from '../notifications.icons'
import {
  formatNotificationTime,
  isExternalLink,
  isUnread,
  notificationLabel,
  notificationLink,
  type NotificationItem,
  type NotificationTimeOptions,
} from '../notifications.utils'

export interface NotificationListProps<T extends NotificationItem = NotificationItem> {
  notifications: readonly T[]
  /**
   * A row was clicked, with where it points (`notificationLink`) or null.
   * Without it, a row with a link is a plain link (an external one opens in a
   * new tab) and a row without one is not clickable.
   */
  onOpen?: (notification: T, href: string | null) => void
  /** Shows a mark-read button on each unread row. */
  onMarkRead?: (notification: T) => void
  /** Shows skeleton rows in place of the list. */
  loading?: boolean
  /** Shown in place of the list when it could not be read. */
  error?: React.ReactNode
  onRetry?: () => void
  /** Shown when there are no notifications. */
  emptyMessage?: React.ReactNode
  /** The list has more pages: shows a `Load more` button. */
  hasMore?: boolean
  loadingMore?: boolean
  onLoadMore?: () => void
  /** Tighter rows with the body on one line (the bell's popover). */
  dense?: boolean
  /** An extra line under a row's body (an inbox: the type, the organization). */
  meta?: (notification: T) => React.ReactNode
  /** Time formatting: pass `now` (and `timeZone`) for stable stories and tests. */
  timeOptions?: NotificationTimeOptions
  /** The list's accessible name. */
  'aria-label'?: string
  sx?: SxProps<Theme>
}

const SKELETON_ROWS = 4

const UnreadDot = ({ unread }: { unread: boolean }) => (
  <Box
    component="span"
    aria-hidden
    data-testid={unread ? 'unread-dot' : undefined}
    sx={{
      flexShrink: 0,
      width: 8,
      height: 8,
      mt: 0.75,
      borderRadius: '50%',
      bgcolor: unread ? 'primary.main' : 'transparent',
    }}
  />
)

const RowContent = ({
  notification,
  time,
  dense,
  meta,
}: {
  notification: NotificationItem
  time: string
  dense: boolean
  meta?: React.ReactNode
}) => {
  const unread = isUnread(notification)
  return (
    <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start', width: '100%', minWidth: 0 }}>
      <UnreadDot unread={unread} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography
            variant="body2"
            noWrap
            sx={{ flex: 1, minWidth: 0, fontWeight: unread ? 700 : 500 }}
          >
            {notification.title}
          </Typography>
          {time && (
            <Typography
              variant="caption"
              color={unread ? 'primary' : 'text.secondary'}
              sx={{ flexShrink: 0 }}
              title={notification.createdAt}
            >
              {time}
            </Typography>
          )}
        </Box>
        {notification.body && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 0.25,
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              WebkitLineClamp: dense ? 1 : 2,
              wordBreak: 'break-word',
            }}
          >
            {notification.body}
          </Typography>
        )}
        {meta ? (
          <Typography
            variant="caption"
            color="text.secondary"
            component="div"
            data-testid="notification-meta"
            sx={{ mt: 0.25 }}
          >
            {meta}
          </Typography>
        ) : null}
      </Box>
    </Box>
  )
}

const NotificationRow = <T extends NotificationItem>({
  notification,
  onOpen,
  onMarkRead,
  dense,
  meta,
  timeOptions,
}: {
  notification: T
  onOpen?: NotificationListProps<T>['onOpen']
  onMarkRead?: NotificationListProps<T>['onMarkRead']
  dense: boolean
  meta?: NotificationListProps<T>['meta']
  timeOptions?: NotificationTimeOptions
}) => {
  const n = notification
  const unread = isUnread(n)
  const time = formatNotificationTime(n.createdAt, timeOptions)
  const href = notificationLink(n)
  const label = notificationLabel(n, time)
  const content = <RowContent notification={n} time={time} dense={dense} meta={meta?.(n)} />
  const py = dense ? 1 : 1.5
  // Leave room for the mark-read button so the time is not under it.
  const pr = onMarkRead && unread ? 7 : 2

  let main: React.ReactNode
  if (onOpen) {
    main = (
      <ListItemButton aria-label={label} onClick={() => onOpen(n, href)} sx={{ py, pr }}>
        {content}
      </ListItemButton>
    )
  } else if (href) {
    const external = isExternalLink(href)
    main = (
      <ListItemButton
        component="a"
        href={href}
        aria-label={label}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        sx={{ py, pr }}
      >
        {content}
      </ListItemButton>
    )
  } else {
    main = (
      <Box aria-label={label} role="group" sx={{ px: 2, py, pr, width: '100%' }}>
        {content}
      </Box>
    )
  }

  return (
    <ListItem
      disablePadding
      divider
      data-notification-id={n.id}
      data-unread={unread ? 'true' : 'false'}
      sx={{ bgcolor: unread ? 'action.hover' : undefined }}
      secondaryAction={
        onMarkRead && unread ? (
          <Tooltip title="Mark as read">
            <IconButton
              edge="end"
              size="small"
              aria-label={`Mark ${n.title} as read`}
              onClick={() => onMarkRead(n)}
            >
              <CheckIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : undefined
      }
    >
      {main}
    </ListItem>
  )
}

/**
 * A user's in-app notifications (notifications-live-1 3.2): one row each with
 * an unread dot, the title, the body, how long ago, and a mark-read button.
 * Rows render in the order given; `sortNotifications` orders them newest
 * first. Loading, failed, empty and paged states are built in.
 */
export const NotificationList = <T extends NotificationItem>({
  notifications,
  onOpen,
  onMarkRead,
  loading = false,
  error,
  onRetry,
  emptyMessage = 'No notifications yet',
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  dense = false,
  meta,
  timeOptions,
  'aria-label': ariaLabel = 'Notifications',
  sx,
}: NotificationListProps<T>) => {
  if (loading) {
    return (
      <Box aria-busy="true" aria-label={`${ariaLabel}: loading`} sx={sx}>
        {Array.from({ length: SKELETON_ROWS }, (_, i) => (
          <Box key={i} sx={{ px: 2, py: dense ? 1 : 1.5 }}>
            <Skeleton variant="text" width="55%" />
            <Skeleton variant="text" width="90%" />
          </Box>
        ))}
      </Box>
    )
  }

  if (error) {
    return (
      <Box sx={sx}>
        <Alert
          severity="error"
          action={
            onRetry && (
              <Button color="inherit" size="small" onClick={onRetry}>
                Retry
              </Button>
            )
          }
        >
          {error}
        </Alert>
      </Box>
    )
  }

  if (notifications.length === 0) {
    return (
      <Box sx={sx}>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ px: 2, py: 4, textAlign: 'center' }}
        >
          {emptyMessage}
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={sx}>
      <List aria-label={ariaLabel} disablePadding>
        {notifications.map((n) => (
          <NotificationRow
            key={n.id}
            notification={n}
            onOpen={onOpen}
            onMarkRead={onMarkRead}
            dense={dense}
            meta={meta}
            timeOptions={timeOptions}
          />
        ))}
      </List>
      {hasMore && onLoadMore && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
          <Button size="small" onClick={onLoadMore} disabled={loadingMore}>
            {loadingMore ? 'Loading…' : 'Load more'}
          </Button>
        </Box>
      )}
    </Box>
  )
}
