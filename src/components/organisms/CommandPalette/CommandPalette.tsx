import React, { type KeyboardEvent, type ReactNode, useEffect, useMemo, useState } from 'react'
import {
  Box,
  Dialog,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  TextField,
  Typography,
  type SxProps,
  type Theme,
} from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface CommandPaletteItem {
  key: string
  label: string
  /** Group heading; items without one come first, ungrouped. */
  group?: string
  /** Secondary text, such as a shortcut or a path. */
  hint?: string
  icon?: ReactNode
  /** Extra words the search matches besides the label and the group. */
  keywords?: string[]
  /** Shown but not runnable. */
  disabled?: boolean
  /** Left out of the palette. */
  hidden?: boolean
}

export interface CommandPaletteProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  open: boolean
  onClose: () => void
  commands: CommandPaletteItem[]
  /** Called with the chosen command; the palette then calls `onClose`. */
  onSelect: (command: CommandPaletteItem) => void
  placeholder?: string
  emptyText?: string
  sx?: SxProps<Theme>
  className?: string
}

/** Whether a command matches every word of the query. */
export function matchesCommand(command: CommandPaletteItem, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const haystack = [command.label, command.group ?? '', ...(command.keywords ?? [])]
    .join(' ')
    .toLowerCase()
  return words.every((w) => haystack.includes(w))
}

/** A searchable list of commands in a dialog: type, move with the arrow keys, Enter runs. */
export function CommandPalette({
  open,
  onClose,
  commands,
  onSelect,
  placeholder = 'Type a command or search…',
  emptyText = 'No matching commands',
  ui,
  sx,
  className,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
    }
  }, [open])

  const results = useMemo(
    () => commands.filter((c) => !c.hidden && matchesCommand(c, query)),
    [commands, query],
  )
  const runnable = results.filter((c) => !c.disabled)
  const current = runnable[Math.min(active, runnable.length - 1)]

  const run = (c: CommandPaletteItem) => {
    if (c.disabled) return
    onSelect(c)
    onClose()
  }

  const move = (delta: number) => {
    if (runnable.length === 0) return
    setActive((i) => (Math.min(i, runnable.length - 1) + delta + runnable.length) % runnable.length)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      move(1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      move(-1)
    } else if (e.key === 'Enter' && current) {
      e.preventDefault()
      run(current)
    }
  }

  let lastGroup: string | undefined
  const rows = results.map((c) => {
    const heading = c.group !== lastGroup && c.group ? c.group : undefined
    lastGroup = c.group
    return (
      <React.Fragment key={c.key}>
        {heading && <ListSubheader disableSticky>{heading}</ListSubheader>}
        <ListItemButton
          data-testid={`command-${c.key}`}
          selected={c === current}
          disabled={c.disabled}
          onClick={() => run(c)}
        >
          {c.icon && <ListItemIcon sx={{ minWidth: 36 }}>{c.icon}</ListItemIcon>}
          <ListItemText primary={c.label} />
          {c.hint && (
            <Typography variant="caption" color="text.secondary">
              {c.hint}
            </Typography>
          )}
        </ListItemButton>
      </React.Fragment>
    )
  })

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-label="Command palette"
      {...uiProps(ui ?? 'command-palette')}
      className={className}
      sx={sx}
    >
      <Box sx={{ p: 1.5 }}>
        <TextField
          autoFocus
          fullWidth
          size="small"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          inputProps={{ 'aria-label': 'Search commands', role: 'combobox' }}
        />
      </Box>
      {results.length === 0 ? (
        <Typography color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>
          {emptyText}
        </Typography>
      ) : (
        <List dense sx={{ maxHeight: 360, overflow: 'auto', pt: 0 }}>
          {rows}
        </List>
      )}
    </Dialog>
  )
}
