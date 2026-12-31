import React, { type ReactNode } from 'react'
import { Box, type SxProps, type Theme } from '@mui/material'

import type { ThemeTokens } from '../../../theme/definition'

export interface InlineCodeProps {
  children: ReactNode
  sx?: SxProps<Theme>
}

/** A short run of code inside text, in the theme's monospace stack. */
export const InlineCode = ({ children, sx }: InlineCodeProps) => (
  <Box
    component="code"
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
