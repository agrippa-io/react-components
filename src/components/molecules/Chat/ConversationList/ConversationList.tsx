import React from 'react'
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  Skeleton,
  Typography,
} from '@mui/material'
import type { SxProps, Theme } from '@mui/material'

import {
  conversationLabel,
  formatConversationTime,
  formatUnread,
  conversationInitials,
  previewText,
  type ConversationSummary,
  type FormatTimeOptions,
} from './conversationList.utils'

export interface ConversationListProps {
  conversations: readonly ConversationSummary[]
  /** The open conversation: its row is highlighted and marked `aria-current`. */
  selectedId?: string | null
  onSelect?: (id: string, conversation: ConversationSummary) => void
  /** Shows skeleton rows in place of the list. */
  loading?: boolean
  /** Shown in place of the list when it could not be read. */
  error?: React.ReactNode
  onRetry?: () => void
  /** Shown when there are no conversations. */
  emptyMessage?: React.ReactNode
  /** The list has more pages (`nextCursor`): shows a `Load more` button. */
  hasMore?: boolean
  loadingMore?: boolean
  onLoadMore?: () => void
  /** Time formatting: pass `now` (and `timeZone`) for stable stories and tests. */
  timeOptions?: FormatTimeOptions
  /** The list's accessible name. */
  'aria-label'?: string
  sx?: SxProps<Theme>
}

const SKELETON_ROWS = 5

const PresenceDot = ({ online }: { online: boolean }) => (
  <Box
    component="span"
    data-presence={online ? 'online' : 'offline'}
    sx={{
      width: 12,
      height: 12,
      borderRadius: '50%',
      border: 2,
      borderColor: 'background.paper',
      bgcolor: online ? 'success.main' : 'grey.400',
    }}
  />
)

const ConversationAvatar = ({ conversation }: { conversation: ConversationSummary }) => {
  const { kind, title, avatarUrl, presence } = conversation
  const avatar = (
    <Avatar
      src={avatarUrl}
      alt=""
      variant={kind === 'channel' ? 'rounded' : 'circular'}
      sx={{
        width: 40,
        height: 40,
        fontSize: '0.95rem',
        // MUI's default greys fail WCAG AA contrast for the initials in both modes.
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
      }}
    >
      {kind === 'channel' ? '#' : conversationInitials(title)}
    </Avatar>
  )
  if (kind !== 'direct' || !presence) return avatar
  return (
    <Badge
      overlap="circular"
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      badgeContent={<PresenceDot online={presence === 'online'} />}
    >
      {avatar}
    </Badge>
  )
}

const UnreadBadge = ({ conversation }: { conversation: ConversationSummary }) => {
  const { unread, mentions = 0, muted } = conversation
  if (unread <= 0) return null
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }} aria-hidden>
      {mentions > 0 && (
        <Box
          component="span"
          data-testid="mention-badge"
          sx={{
            minWidth: 20,
            height: 20,
            borderRadius: 10,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            fontSize: '0.75rem',
            fontWeight: 700,
          }}
        >
          @
        </Box>
      )}
      <Box
        component="span"
        data-testid="unread-badge"
        data-muted={muted ? 'true' : undefined}
        sx={{
          minWidth: 20,
          height: 20,
          px: 0.75,
          borderRadius: 10,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: muted ? 'action.disabled' : 'primary.main',
          color: muted ? 'text.primary' : 'primary.contrastText',
          fontSize: '0.75rem',
          fontWeight: 600,
        }}
      >
        {formatUnread(unread)}
      </Box>
    </Box>
  )
}

const secondaryLine = (c: ConversationSummary): string => {
  if (c.lastMessage) return previewText(c.kind, c.lastMessage)
  return 'No messages yet'
}

const ConversationRow = ({
  conversation,
  selected,
  onSelect,
  timeOptions,
}: {
  conversation: ConversationSummary
  selected: boolean
  onSelect?: ConversationListProps['onSelect']
  timeOptions?: FormatTimeOptions
}) => {
  const c = conversation
  const hasUnread = c.unread > 0
  const time = c.lastMessage ? formatConversationTime(c.lastMessage.createdAt, timeOptions) : ''
  const showOnline = c.kind !== 'direct' && c.onlineCount !== undefined && c.onlineCount > 0
  return (
    <ListItem disablePadding data-conversation-id={c.id} data-unread={c.unread}>
      <ListItemButton
        selected={selected}
        aria-current={selected ? 'true' : undefined}
        aria-label={conversationLabel(c)}
        onClick={() => onSelect?.(c.id, c)}
        sx={{ gap: 1.5, alignItems: 'center', opacity: c.archived ? 0.6 : 1 }}
      >
        <ListItemAvatar sx={{ minWidth: 0 }}>
          <ConversationAvatar conversation={c} />
        </ListItemAvatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography
              variant="body2"
              noWrap
              sx={{ flex: 1, minWidth: 0, fontWeight: hasUnread && !c.muted ? 700 : 500 }}
            >
              {c.kind === 'channel' ? `# ${c.title}` : c.title}
            </Typography>
            {time && (
              <Typography
                variant="caption"
                color={hasUnread && !c.muted ? 'primary' : 'text.secondary'}
                sx={{ flexShrink: 0 }}
                title={c.lastMessage?.createdAt}
              >
                {time}
              </Typography>
            )}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.25 }}>
            <Typography
              variant="body2"
              color="text.secondary"
              noWrap
              sx={{
                flex: 1,
                minWidth: 0,
                fontStyle: c.lastMessage?.deleted || !c.lastMessage ? 'italic' : undefined,
                fontWeight: hasUnread && !c.muted ? 500 : 400,
              }}
            >
              {secondaryLine(c)}
            </Typography>
            <UnreadBadge conversation={c} />
          </Box>
          {(showOnline || c.muted || c.archived) && (
            <Typography variant="caption" color="text.secondary" component="p" noWrap>
              {[
                showOnline ? `${c.onlineCount} online` : null,
                c.muted ? 'Muted' : null,
                c.archived ? 'Archived' : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </Typography>
          )}
        </Box>
      </ListItemButton>
    </ListItem>
  )
}

/**
 * The viewer's conversations (chat-1 6.2): one row per conversation with its
 * avatar and presence, title, last message, time, and unread and mention
 * badges. Rows render in the order given; `sortConversations` orders them by
 * newest activity. Loading, failed, empty and paged states are built in.
 */
export const ConversationList = ({
  conversations,
  selectedId,
  onSelect,
  loading = false,
  error,
  onRetry,
  emptyMessage = 'No conversations yet',
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  timeOptions,
  'aria-label': ariaLabel = 'Conversations',
  sx,
}: ConversationListProps) => {
  if (loading) {
    return (
      <Box aria-busy="true" aria-label={`${ariaLabel}: loading`} sx={sx}>
        {Array.from({ length: SKELETON_ROWS }, (_, i) => (
          <Box key={i} sx={{ display: 'flex', gap: 1.5, alignItems: 'center', px: 2, py: 1 }}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="text" width="85%" />
            </Box>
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

  if (conversations.length === 0) {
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
        {conversations.map((c) => (
          <ConversationRow
            key={c.id}
            conversation={c}
            selected={c.id === selectedId}
            onSelect={onSelect}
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
