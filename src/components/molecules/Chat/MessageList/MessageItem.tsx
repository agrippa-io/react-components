import React from 'react'
import { Avatar, Box, Button, Typography } from '@mui/material'

import type { ChatMessageView, ChatPerson } from '../chat.types'
import {
  formatMessageTime,
  personInitials,
  splitMentions,
  type ChatDateOptions,
} from '../chat.utils'

export interface MessageItemProps extends ChatDateOptions {
  message: ChatMessageView
  author?: ChatPerson
  people: ChatPerson[]
  currentUserId?: string
  showHeader: boolean
  /** Names of the members whose read position stops here. */
  readBy: string[]
  onRetry?: (message: ChatMessageView) => void
  onDiscard?: (message: ChatMessageView) => void
}

const AVATAR = 32

/** `A`, `A and B`, `A, B and C`, `A, B and 2 others`. */
export const formatReaders = (names: string[]): string => {
  if (names.length <= 1) return names.join('')
  if (names.length <= 3) return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
  return `${names.slice(0, 2).join(', ')} and ${names.length - 2} others`
}

/** One message: its header, body, edited/deleted marks, send state and read markers. */
export const MessageItem = ({
  message,
  author,
  people,
  currentUserId,
  showHeader,
  readBy,
  onRetry,
  onDiscard,
  timeZone,
  locale,
}: MessageItemProps) => {
  const status = message.status ?? 'sent'
  const own = message.authorId === currentUserId
  const name = own ? 'You' : (author?.name ?? 'Unknown member')
  const time = formatMessageTime(message.createdAt, { timeZone, locale })
  const deleted = Boolean(message.deletedAt)

  return (
    <Box
      component="article"
      aria-label={`${name} at ${time}`}
      data-status={status}
      data-own={own || undefined}
      data-deleted={deleted || undefined}
      data-seq={message.seq}
      sx={{
        display: 'flex',
        gap: 1.5,
        px: 2,
        pt: showHeader ? 1.5 : 0.25,
        pb: 0.25,
        opacity: status === 'pending' ? 0.6 : 1,
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <Box sx={{ width: AVATAR, flexShrink: 0 }}>
        {showHeader && (
          <Avatar
            src={author?.avatarUrl}
            alt=""
            sx={{
              width: AVATAR,
              height: AVATAR,
              fontSize: 14,
              // MUI's default greys fail WCAG AA contrast for the initials in both modes.
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
            }}
          >
            {personInitials(author?.name ?? '?')}
          </Avatar>
        )}
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        {showHeader && (
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="subtitle2" component="span">
              {name}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              component="time"
              dateTime={message.createdAt}
            >
              {time}
            </Typography>
          </Box>
        )}
        {deleted ? (
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
            This message was deleted
          </Typography>
        ) : (
          <Typography
            variant="body2"
            component="p"
            sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', m: 0 }}
          >
            {splitMentions(message.body, message.mentions, people).map((segment, i) =>
              segment.mention ? (
                <Box
                  key={i}
                  component="span"
                  data-mention={segment.mention.id}
                  sx={{
                    px: 0.25,
                    borderRadius: 0.5,
                    fontWeight: 500,
                    color: 'primary.main',
                    bgcolor:
                      segment.mention.id === currentUserId ? 'warning.light' : 'action.selected',
                  }}
                >
                  {segment.text}
                </Box>
              ) : (
                <React.Fragment key={i}>{segment.text}</React.Fragment>
              ),
            )}
            {message.editedAt && (
              <Typography
                variant="caption"
                color="text.secondary"
                component="span"
                title={`Edited ${formatMessageTime(message.editedAt, { timeZone, locale })}`}
                sx={{ ml: 0.5 }}
              >
                (edited)
              </Typography>
            )}
          </Typography>
        )}
        {status === 'pending' && (
          <Typography variant="caption" color="text.secondary" component="p" role="status">
            Sending…
          </Typography>
        )}
        {status === 'failed' && (
          <Box role="alert" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="caption" color="error" component="span">
              {message.error ?? 'Not sent'}
            </Typography>
            {onRetry && (
              <Button size="small" onClick={() => onRetry(message)} sx={{ minWidth: 0, p: 0 }}>
                Retry
              </Button>
            )}
            {onDiscard && (
              <Button
                size="small"
                color="inherit"
                onClick={() => onDiscard(message)}
                sx={{ minWidth: 0, p: 0 }}
              >
                Discard
              </Button>
            )}
          </Box>
        )}
        {readBy.length > 0 && (
          <Typography
            variant="caption"
            color="text.secondary"
            component="p"
            data-testid="read-marker"
          >
            Seen by {formatReaders(readBy)}
          </Typography>
        )}
      </Box>
    </Box>
  )
}
