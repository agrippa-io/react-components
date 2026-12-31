import React from 'react'
import { Chip, type ChipProps } from '@mui/material'

import { toneColors } from '../TonePill'

import { uiProps } from '../Ui'

export interface EnvironmentChipProps extends Omit<ChipProps, 'color' | 'label'> {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** The environment kind: a key of `theme.tokens.environment` (prod, staging, e2e, dev, local). */
  kind: string
  name: string
}

/** Marks which environment the user is operating in; colours from `theme.tokens.environment[kind]`. */
export const EnvironmentChip = ({ kind, name, ui, sx, ...props }: EnvironmentChipProps) => (
  <Chip
    size="small"
    label={name}
    variant="outlined"
    {...uiProps(ui ?? 'environment-chip')}
    data-kind={kind}
    sx={[
      (t) => {
        const c = toneColors(t, kind, 'tint', 'environment')
        return {
          backgroundColor: c.bg ?? 'transparent',
          color: c.fg,
          borderColor: c.border,
          fontWeight: 600,
        }
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
    {...props}
  />
)
