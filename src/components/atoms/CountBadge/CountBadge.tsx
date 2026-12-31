import React from 'react'
import { Box, type SxProps, type Theme } from '@mui/material'

import { toneColors } from '../TonePill'

import { uiProps } from '../Ui'

export interface CountBadgeProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  count: number
  /** Shown as `max+` above it. */
  max?: number
  /** Render a zero; by default a zero renders nothing. */
  showZero?: boolean
  tone?: string
  sx?: SxProps<Theme>
  className?: string
}

/** A small count in a tone, capped at `max+`. */
export const CountBadge = ({
  count,
  max = 99,
  showZero = false,
  tone = 'neutral',
  ui,
  sx,
  className,
}: CountBadgeProps) => {
  if (count === 0 && !showZero) return null
  return (
    <Box
      component="span"
      {...uiProps(ui ?? 'count-badge')}
      data-tone={tone}
      className={className}
      sx={[
        (t) => {
          const c = toneColors(t, tone, 'solid')
          return {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 20,
            height: 20,
            px: 0.75,
            borderRadius: 10,
            fontSize: 12,
            fontWeight: 600,
            lineHeight: 1,
            color: c.fg,
            backgroundColor: c.bg,
          }
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {count > max ? `${max}+` : count}
    </Box>
  )
}
