import React from 'react'
import { Button, Chip, MenuItem, Stack, TextField } from '@mui/material'

import type { RunStateKey } from '../../types/groupB'
import type { RunFiltersProps } from '../../types/groupB'

export type { RunFiltersProps }

const STATES: { key: RunStateKey; label: string }[] = [
  { key: 'running', label: 'Running' },
  { key: 'finished', label: 'Finished' },
  { key: 'failed', label: 'Failed' },
]

/** Run-state chips (one at a time; press again to clear) and an epic picker for the runs list. */
export function RunFilters({ value, onChange, epics, className }: RunFiltersProps) {
  const active = !!value.state || !!value.epic
  return (
    <Stack
      role="search"
      aria-label="Filter runs"
      direction="row"
      gap={1.5}
      flexWrap="wrap"
      alignItems="center"
      className={className}
    >
      <Stack direction="row" gap={1} role="group" aria-label="Run state">
        {STATES.map(({ key, label }) => {
          const on = value.state === key
          return (
            <Chip
              key={key}
              label={label}
              size="small"
              clickable
              color={on ? 'primary' : 'default'}
              variant={on ? 'filled' : 'outlined'}
              aria-pressed={on}
              onClick={() => onChange({ ...value, state: on ? undefined : key })}
            />
          )
        })}
      </Stack>
      <TextField
        select
        size="small"
        label="Epic"
        value={value.epic ?? ''}
        onChange={(e) => onChange({ ...value, epic: e.target.value || undefined })}
        sx={{ minWidth: 200 }}
      >
        <MenuItem value="">All epics</MenuItem>
        {/* Keep a filter from the URL selectable even when the epic list doesn't have it. */}
        {[...new Set([...epics, ...(value.epic ? [value.epic] : [])])].sort().map((k) => (
          <MenuItem key={k} value={k}>
            {k}
          </MenuItem>
        ))}
      </TextField>
      {active && (
        <Button size="small" onClick={() => onChange({})}>
          Clear filters
        </Button>
      )}
    </Stack>
  )
}
