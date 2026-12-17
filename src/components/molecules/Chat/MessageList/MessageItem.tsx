import React from 'react'
import { Avatar, Box, Button, Typography } from '@mui/material'

import type { ChatMessageView, ChatPerson } from '../chat.types'
import {
  formatMessageTime,
  personInitials,
  splitMentions,
  type ChatDateOptions,
} from '../chat.utils'
import { MessageActionsMenu, type MessageActionKind } from './MessageActions'
import { hasAnyAction, type MessageActionSet } from './messageActions.utils'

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
  /** The per-message actions the viewer gets (Edit, Delete, Report); none shows no menu. */
  actions?: MessageActionSet
  /** An action was chosen from the message's menu. */
  onAction?: (kind: MessageActionKind, message: ChatMessageView) => void
  /** Shown in place of the body while the message is being edited. */
  editor?: React.ReactNode
  /** The viewer reported this message. */
  reported?: boolean
}

const AVATAR = 32

/** `A`, `A and B`, `A, B and C`, `A, B and 2 others`. */
export const formatReaders = (names: string[]): string => {
  if (names.length <= 1) return names.join('')
  if (names.length <= 3) return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
  return `${names.slice(0, 2).join(', ')} and ${names.length - 2} others`
}

/**
 * One message: its header, body, edited/deleted marks, send state, read markers
 * and its actions menu (Edit, Delete, Report; followups-3 chat-1-38).
 */
export const MessageItem = ({
  message,
  author,
  people,
  currentUserId,
  showHeader,
  readBy,
  onRetry,
  onDiscard,
  actions,
  onAction,
  editor,
  reported = false,
  timeZone,
  locale,
}: MessageItemProps) => {
  const status = message.status ?? 'sent'
  const own = message.authorId === currentUserId
  const name = own ? 'You' : (author?.name ?? 'Unknown member')
  const time = formatMessageTime(message.createdAt, { timeZone, locale })
  const deleted = Boolean(message.deletedAt)
  const label = `${name} at ${time}`
  const showMenu = Boolean(actions && onAction && hasAnyAction(actions)) && !editor

  return (
    <Box
      component="article"
      aria-label={label}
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
        '& .chat-message-actions': { opacity: 0 },
        '&:hover .chat-message-actions, &:focus-within .chat-message-actions': { opacity: 1 },
        '@media (hover: none)': { '& .chat-message-actions': { opacity: 1 } },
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
        {editor ? (
          editor
        ) : deleted ? (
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
        {reported && (
          <Typography variant="caption" color="text.secondary" component="p" role="status">
            Reported. Your organization’s admins will review it.
          </Typography>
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
      {showMenu && (
        <MessageActionsMenu
          actions={actions as MessageActionSet}
          label={label}
          onSelect={(kind) => onAction?.(kind, message)}
        />
      )}
    </Box>
  )
}
