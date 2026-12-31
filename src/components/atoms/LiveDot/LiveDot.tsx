import React from 'react'

import { Box, keyframes, type SxProps, type Theme } from '@mui/material'

import { uiProps } from '../Ui'

const pulse = keyframes`
  0% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.8); }
  100% { opacity: 1; transform: scale(1); }
`

export interface LiveDotProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** Colour from the theme palette. */
  tone?: 'success' | 'warning' | 'error' | 'info' | 'primary'
  /** Pulses while live; a still dot when false. */
  live?: boolean
  /** Diameter in px. */
  size?: number
  /** Accessible name. */
  label?: string
  sx?: SxProps<Theme>
  className?: string
}

/** A small dot that pulses while something is live. */
export const LiveDot = ({
  tone = 'success',
  live = true,
  size = 8,
  label = 'Live',
  ui,
  sx,
  className,
}: LiveDotProps) => (
  <Box
    component="span"
    role="img"
    aria-label={label}
    {...uiProps(ui ?? 'live-dot')}
    data-status={live ? 'live' : 'idle'}
    className={className}
    sx={[
      (t) => ({
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        bgcolor: t.palette[tone].main,
        animation: live ? `${pulse} 1.6s ease-in-out infinite` : 'none',
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  />
)
