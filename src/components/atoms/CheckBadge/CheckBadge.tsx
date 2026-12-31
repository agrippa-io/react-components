import React from 'react'
import { Box, type SxProps, type Theme } from '@mui/material'

import { toneColors } from '../TonePill'

import { uiProps } from '../Ui'

export type CheckStatus = 'pass' | 'partial' | 'missing'

const CHECK: Record<CheckStatus, { tone: string; glyph: string }> = {
  pass: { tone: 'done', glyph: '✓' },
  partial: { tone: 'wip', glyph: '◐' },
  missing: { tone: 'out', glyph: '✕' },
}

export interface CheckBadgeProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  status: CheckStatus
  /** Accessible name and hover text (the evidence). */
  label: string
  sx?: SxProps<Theme>
  className?: string
}

/** A pass / partial / missing square for a matrix of checks. */
export const CheckBadge = ({ status, label, ui, sx, className }: CheckBadgeProps) => {
  const { tone, glyph } = CHECK[status]
  return (
    <Box
      component="span"
      role="img"
      aria-label={label}
      title={label}
      {...uiProps(ui ?? 'check-badge')}
      data-status={status}
      className={className}
      sx={[
        (t) => {
          const c = toneColors(t, tone)
          return {
            display: 'inline-grid',
            placeItems: 'center',
            width: 22,
            height: 22,
            borderRadius: 1,
            fontSize: 12,
            fontWeight: 600,
            color: c.fg,
            bgcolor: c.bg,
          }
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {glyph}
    </Box>
  )
}
