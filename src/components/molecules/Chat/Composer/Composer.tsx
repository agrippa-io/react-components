import React, { useId, useLayoutEffect, useRef, useState } from 'react'
import { Box, Button, List, ListItemButton, Paper, TextField, Typography } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'

import type { ChatPerson } from '../chat.types'
import {
  findMentionQuery,
  insertMention,
  matchPeople,
  mentionedIds,
  newClientMessageId,
  type MentionQuery,
} from './composer.utils'

/** What the composer sends: `POST /chat/v1/conversations/:id/messages`'s body. */
export interface ComposerDraft {
  body: string
  mentions: string[]
  /** The same on every retry of one message, so a resend is idempotent (chat-1 D2). */
  clientMessageId: string
}

export interface ComposerProps {
  /**
   * Sends a message. The input clears at once (an optimistic send); when the
   * returned promise rejects, the message is kept below the input with Retry
   * and Edit, unless `showFailed` is off because the list shows failed sends.
   */
  onSend: (draft: ComposerDraft) => void | Promise<unknown>
  /** Members who can be mentioned with `@`. */
  people?: ChatPerson[]
  /** The viewer, left out of the mention suggestions. */
  currentUserId?: string
  /** Called at most every 3 seconds while the viewer types (for the typing signal). */
  onTyping?: () => void
  placeholder?: string
  disabled?: boolean
  /** Default 4000, the service's limit. */
  maxLength?: number
  /** Enter sends and Shift+Enter adds a line. Default true; off, Ctrl/⌘+Enter sends. */
  sendOnEnter?: boolean
  /** Keep failed sends below the input with Retry. Default true. */
  showFailed?: boolean
  autoFocus?: boolean
  sx?: SxProps<Theme>
}

interface FailedSend {
  draft: ComposerDraft
  error: string
}

const TYPING_INTERVAL_MS = 3000

const errorMessage = (error: unknown) =>
  error instanceof Error && error.message ? error.message : 'Not sent'

/**
 * The message input (chat-1 6.3): `@` mentions with keyboard suggestions,
 * Enter to send, and an optimistic send that clears the input at once and
 * keeps a failed message for retry with the same client message ID.
 */
export const Composer = ({
  onSend,
  people = [],
  currentUserId,
  onTyping,
  placeholder = 'Write a message',
  disabled = false,
  maxLength = 4000,
  sendOnEnter = true,
  showFailed = true,
  autoFocus,
  sx,
}: ComposerProps) => {
  const id = useId()
  const listboxId = `${id}-mentions`
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState('')
  const [chosen, setChosen] = useState<ChatPerson[]>([])
  const [mention, setMention] = useState<MentionQuery | null>(null)
  const [active, setActive] = useState(0)
  const [failed, setFailed] = useState<FailedSend[]>([])
  const lastTypingRef = useRef(0)
  const caretRef = useRef<number | null>(null)

  // Puts the caret after an inserted mention once the new text is rendered.
  useLayoutEffect(() => {
    const input = inputRef.current
    if (caretRef.current === null || !input) return
    input.focus()
    input.setSelectionRange(caretRef.current, caretRef.current)
    caretRef.current = null
  }, [text])

  const suggestions = mention ? matchPeople(people, mention.query, { exclude: currentUserId }) : []
  const open = suggestions.length > 0
  const length = text.trim().length
  const tooLong = length > maxLength
  const canSend = !disabled && length > 0 && !tooLong

  const send = (draft: ComposerDraft) => {
    let result: void | Promise<unknown>
    try {
      result = onSend(draft)
    } catch (error) {
      result = Promise.reject(error)
    }
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      ;(result as Promise<unknown>).catch((error: unknown) => {
        if (showFailed) setFailed((list) => [...list, { draft, error: errorMessage(error) }])
      })
    }
  }

  const submit = () => {
    if (!canSend) return
    const body = text.trim()
    const draft = {
      body,
      mentions: mentionedIds(body, chosen),
      clientMessageId: newClientMessageId(),
    }
    setText('')
    setChosen([])
    setMention(null)
    send(draft)
  }

  const retry = (item: FailedSend) => {
    setFailed((list) => list.filter((f) => f !== item))
    send(item.draft)
  }

  const edit = (item: FailedSend) => {
    setFailed((list) => list.filter((f) => f !== item))
    setText(item.draft.body)
    setChosen(people.filter((p) => item.draft.mentions.includes(p.id)))
    caretRef.current = item.draft.body.length
  }

  const choose = (person: ChatPerson) => {
    /* v8 ignore next -- @preserve */
    if (!mention) return
    const next = insertMention(text, mention, person)
    setText(next.text)
    setChosen((list) => (list.some((p) => p.id === person.id) ? list : [...list, person]))
    setMention(null)
    caretRef.current = next.caret
  }

  const onChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = event.target.value
    setText(value)
    /* v8 ignore next -- @preserve */
    setMention(findMentionQuery(value, event.target.selectionStart ?? value.length))
    setActive(0)
    const now = Date.now()
    if (onTyping && value && now - lastTypingRef.current >= TYPING_INTERVAL_MS) {
      lastTypingRef.current = now
      onTyping()
    }
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.nativeEvent.isComposing) return
    if (open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        setActive((i) => (i + step + suggestions.length) % suggestions.length)
        return
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault()
        choose(suggestions[Math.min(active, suggestions.length - 1)])
        return
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        setMention(null)
        return
      }
    }
    if (event.key !== 'Enter') return
    const modified = event.metaKey || event.ctrlKey
    if (sendOnEnter ? !event.shiftKey : modified) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <Box sx={{ position: 'relative', ...sx }}>
      {open && (
        <Paper
          elevation={4}
          sx={{ position: 'absolute', bottom: '100%', left: 0, mb: 0.5, minWidth: 240, zIndex: 1 }}
        >
          <List id={listboxId} role="listbox" aria-label="Mention someone" dense>
            {suggestions.map((person, i) => (
              <ListItemButton
                key={person.id}
                id={`${listboxId}-${person.id}`}
                role="option"
                aria-selected={i === active}
                selected={i === active}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(person)}
              >
                {person.name}
              </ListItemButton>
            ))}
          </List>
        </Paper>
      )}
      {showFailed && failed.length > 0 && (
        <Box sx={{ mb: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {failed.map((item) => (
            <Box
              key={item.draft.clientMessageId}
              role="alert"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.5,
                borderRadius: 1,
                border: 1,
                borderColor: 'error.light',
              }}
            >
              <Typography variant="body2" noWrap sx={{ flex: 1, minWidth: 0 }}>
                {item.draft.body}
              </Typography>
              <Typography variant="caption" color="error">
                {item.error}
              </Typography>
              <Button size="small" onClick={() => retry(item)}>
                Retry
              </Button>
              <Button size="small" color="inherit" onClick={() => edit(item)}>
                Edit
              </Button>
            </Box>
          ))}
        </Box>
      )}
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1 }}>
        <TextField
          inputRef={inputRef}
          value={text}
          onChange={onChange}
          onKeyDown={onKeyDown}
          onBlur={() => setMention(null)}
          placeholder={placeholder}
          disabled={disabled}
          autoFocus={autoFocus}
          multiline
          maxRows={8}
          fullWidth
          size="small"
          error={tooLong}
          helperText={
            length >= maxLength * 0.9
              ? `${length.toLocaleString()} / ${maxLength.toLocaleString()}`
              : undefined
          }
          inputProps={{
            'aria-label': 'Message',
            role: 'combobox',
            'aria-autocomplete': 'list',
            'aria-expanded': open,
            'aria-controls': open ? listboxId : undefined,
            'aria-activedescendant': open
              ? `${listboxId}-${suggestions[Math.min(active, suggestions.length - 1)].id}`
              : undefined,
          }}
        />
        <Button variant="contained" onClick={submit} disabled={!canSend}>
          Send
        </Button>
      </Box>
    </Box>
  )
}
