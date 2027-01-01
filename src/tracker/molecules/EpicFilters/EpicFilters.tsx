import React from 'react'
import { Box, Button, Chip, InputAdornment, Stack, TextField, Typography } from '@mui/material'

import type { StatusKey } from '../../types/common'
import type { EpicFiltersProps } from '../../types/groupA'

export type { EpicFiltersProps }

const ORDER: StatusKey[] = ['in_progress', 'in_review', 'blocked', 'planned', 'done', 'left_out']

const LABEL: Record<StatusKey, string> = {
  in_progress: 'In progress',
  in_review: 'In review',
  blocked: 'Blocked',
  planned: 'Planned',
  done: 'Done',
  left_out: 'Left out',
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" />
    </svg>
  )
}

/** Search box and epic-state chips (with counts) for the epic list. */
export function EpicFilters({ epics, value, onChange, shown, className }: EpicFiltersProps) {
  const toggle = (s: StatusKey) =>
    onChange({
      ...value,
      status: value.status.includes(s) ? value.status.filter((x) => x !== s) : [...value.status, s],
    })
  const active = value.q.trim() !== '' || value.status.length > 0
  return (
    <Stack role="search" gap={1.5} aria-label="Filter epics" className={className}>
      <TextField
        size="small"
        type="search"
        label="Search epics"
        placeholder="Key, title or description"
        value={value.q}
        onChange={(e) => onChange({ ...value, q: e.target.value })}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
        sx={{ maxWidth: 420 }}
      />
      <Stack
        direction="row"
        gap={1}
        flexWrap="wrap"
        alignItems="center"
        role="group"
        aria-label="Epic state"
      >
        {ORDER.map((s) => {
          const n = epics.filter((e) => e.status === s).length
          const on = value.status.includes(s)
          return (
            <Chip
              key={s}
              label={`${LABEL[s]} ${n}`}
              size="small"
              clickable
              disabled={!n && !on}
              color={on ? 'primary' : 'default'}
              variant={on ? 'filled' : 'outlined'}
              aria-pressed={on}
              onClick={() => toggle(s)}
            />
          )
        })}
        {active && (
          <Button size="small" onClick={() => onChange({ q: '', status: [] })}>
            Clear filters
          </Button>
        )}
      </Stack>
      {/* Unfiltered, the list's own summary line already gives the count. */}
      <Box role="status">
        {active && (
          <Typography variant="caption" color="text.secondary">
            Showing {shown} of {epics.length} epics
          </Typography>
        )}
      </Box>
    </Stack>
  )
}
