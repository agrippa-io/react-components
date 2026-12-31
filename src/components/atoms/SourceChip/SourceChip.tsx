import React from 'react'
import { Box, type SxProps, type Theme } from '@mui/material'

import { toneColors } from '../TonePill'

import { uiProps } from '../Ui'

export type SourceOrigin = 'here' | 'inherited' | 'default'

export interface SourceChipProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** Set at this scope, inherited from one above, or the default. */
  origin: SourceOrigin
  /** The text: "set here", "from global", "default". */
  label: string
  /** Hover text. */
  title?: string
  sx?: SxProps<Theme>
  className?: string
}

/** Where a value comes from: accent when set here, muted when inherited, dashed for the default. */
export const SourceChip = ({ origin, label, title, ui, sx, className }: SourceChipProps) => (
  <Box
    component="span"
    {...uiProps(ui ?? 'source-chip')}
    data-testid="setting-source"
    data-origin={origin}
    title={title}
    className={className}
    sx={[
      (t) => {
        const c = toneColors(t, origin === 'here' ? 'review' : 'plan')
        return {
          display: 'inline-block',
          px: 1,
          py: 0.5,
          borderRadius: 999,
          whiteSpace: 'nowrap',
          fontSize: 12,
          fontWeight: 600,
          lineHeight: 1,
          color: c.fg,
          backgroundColor: origin === 'default' ? 'transparent' : c.bg,
          border:
            origin === 'default'
              ? `1px dashed ${t.tokens.line?.default ?? t.palette.divider}`
              : '1px solid transparent',
        }
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {label}
  </Box>
)
