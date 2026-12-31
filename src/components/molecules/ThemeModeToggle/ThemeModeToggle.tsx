import React from 'react'
import { ToggleButton, ToggleButtonGroup } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export type ThemeModeValue = 'light' | 'dark' | 'system'

export interface ThemeModeToggleProps {
  /** The current mode. The app keeps it in its own store. */
  mode: ThemeModeValue
  onChange: (mode: ThemeModeValue) => void
  /** Modes offered, in order. */
  modes?: ThemeModeValue[]
  /** The element id (`data-ui`), emitted only when set. */
  ui?: string
}

const LABELS: Record<ThemeModeValue, string> = { light: 'Light', dark: 'Dark', system: 'System' }

/** A controlled light / dark / system switch; it holds no state of its own. */
export function ThemeModeToggle({
  mode,
  onChange,
  modes = ['light', 'dark', 'system'],
  ui,
}: ThemeModeToggleProps) {
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={mode}
      aria-label="Theme mode"
      onChange={(_, next: ThemeModeValue | null) => {
        if (next) onChange(next)
      }}
      {...uiProps(ui)}
    >
      {modes.map((m) => (
        <ToggleButton key={m} value={m} aria-label={LABELS[m]}>
          {LABELS[m]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
