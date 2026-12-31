import React, { type ReactNode } from 'react'
import { Box, type SxProps, type Theme } from '@mui/material'

import { uiProps } from '../Ui'
import type { ThemeTokens } from '../../../theme/definition'

export interface InlineCodeProps {
  children: ReactNode
  /** The element id (`data-ui`), emitted only when set. */
  ui?: string
  sx?: SxProps<Theme>
}

/** A short run of code inside text, in the theme's monospace stack. */
export const InlineCode = ({ children, ui, sx }: InlineCodeProps) => (
  <Box
    component="code"
    {...uiProps(ui)}
    sx={[
      (theme: Theme) => ({
        fontFamily: (theme as { tokens?: ThemeTokens }).tokens?.font?.mono ?? 'monospace',
        fontSize: '0.9em',
        px: 0.5,
        borderRadius: 0.5,
        bgcolor: 'action.hover',
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Box>
)
