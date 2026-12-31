import React from 'react'
import { Box, Button, Chip, MenuItem, Stack, TextField } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface FilterOption {
  value: string
  label: string
}

export interface FilterDefinition {
  /** Key in the `values` record. */
  key: string
  label: string
  /** With options the filter is a select; without, a text field. */
  options?: FilterOption[]
  placeholder?: string
}

export interface FilterBarProps {
  filters: FilterDefinition[]
  values: Record<string, string>
  onChange: (key: string, value: string) => void
  /** Shows a Clear button while any value is set. */
  onClear?: () => void
  ui?: string
}

/** A row of filters described as data, with chips for what is active; controlled. */
export function FilterBar({ filters, values, onChange, onClear, ui }: FilterBarProps) {
  const active = filters.filter((f) => values[f.key])
  return (
    <Box role="search" aria-label="Filters" {...uiProps(ui)}>
      <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
        {filters.map((f) => (
          <TextField
            key={f.key}
            size="small"
            label={f.label}
            placeholder={f.placeholder}
            select={!!f.options}
            value={values[f.key] ?? ''}
            onChange={(e) => onChange(f.key, e.target.value)}
            sx={{ minWidth: 160 }}
          >
            {f.options && [
              <MenuItem key="" value="">
                Any
              </MenuItem>,
              ...f.options.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              )),
            ]}
          </TextField>
        ))}
        {onClear && active.length > 0 && (
          <Button size="small" onClick={onClear}>
            Clear
          </Button>
        )}
      </Stack>
      {active.length > 0 && (
        <Stack direction="row" spacing={1} mt={1} flexWrap="wrap" useFlexGap>
          {active.map((f) => (
            <Chip
              key={f.key}
              size="small"
              label={`${f.label}: ${f.options?.find((o) => o.value === values[f.key])?.label ?? values[f.key]}`}
              onDelete={() => onChange(f.key, '')}
            />
          ))}
        </Stack>
      )}
    </Box>
  )
}
