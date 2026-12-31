import React from 'react'
import { Box, type SxProps, type Theme } from '@mui/material'

import { toneColors, type ToneVariant } from './tone'

import { uiProps } from '../Ui'

export interface TonePillProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** A status tone: a key of `theme.tokens.status` (success, warning, error, info, neutral, done, wip, …). */
  tone: string
  label: React.ReactNode
  /** `tint` text on a tinted fill, `solid` contrast text on the tone, `outline` text with a border only. */
  variant?: ToneVariant
  /** `sm` is the tracker's pill, `md` the portal's chip. */
  size?: 'sm' | 'md'
  sx?: SxProps<Theme>
  className?: string
  title?: string
}

/** A pill in one status tone, coloured from `theme.tokens.status`. */
export const TonePill = ({
  tone,
  label,
  variant = 'tint',
  size = 'sm',
  ui,
  sx,
  ...rest
}: TonePillProps) => (
  <Box
    component="span"
    {...uiProps(ui ?? 'tone-pill')}
    data-tone={tone}
    {...rest}
    sx={[
      (t) => {
        const c = toneColors(t, tone, variant)
        return {
          display: 'inline-flex',
          alignItems: 'center',
          whiteSpace: 'nowrap',
          lineHeight: 1,
          color: c.fg,
          backgroundColor: c.bg ?? 'transparent',
          border: `1px solid ${c.border}`,
          ...(size === 'sm'
            ? { px: 1, py: 0.5, borderRadius: 999, fontSize: 12, fontWeight: 500 }
            : { height: 24, px: 1, borderRadius: 4, fontSize: '0.8125rem', fontWeight: 600 }),
        }
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {label}
  </Box>
)
