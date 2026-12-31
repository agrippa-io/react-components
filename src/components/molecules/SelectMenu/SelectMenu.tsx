import React from 'react'
import { MenuItem, TextField } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface SelectMenuOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectMenuProps {
  /** Visible label and accessible name, e.g. "Organisation" or "Environment". */
  label: string
  options: SelectMenuOption[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  /** Shown when `options` is empty. */
  emptyText?: string
  ui?: string
}

/** A compact select over options given as data (organisations, environments); controlled. */
export function SelectMenu({
  label,
  options,
  value,
  onChange,
  disabled,
  emptyText = 'No options',
  ui,
}: SelectMenuProps) {
  return (
    <TextField
      select
      size="small"
      label={label}
      value={options.some((o) => o.value === value) ? value : ''}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      sx={{ minWidth: 180 }}
      {...uiProps(ui)}
    >
      {options.length === 0 && (
        <MenuItem value="" disabled>
          {emptyText}
        </MenuItem>
      )}
      {options.map((o) => (
        <MenuItem key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </MenuItem>
      ))}
    </TextField>
  )
}
