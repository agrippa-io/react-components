import React, { type ReactNode } from 'react'
import { Box, Paper, Typography, type SxProps, type Theme } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface AuthTemplateProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** A logo or brand element above the card. */
  logo?: ReactNode
  title?: ReactNode
  subtitle?: ReactNode
  /** The form or message in the card. */
  children?: ReactNode
  /** Below the card, e.g. a link to sign up. */
  footer?: ReactNode
  /** Where toasts render. */
  toasts?: ReactNode
  /** Card max width in px. */
  maxWidth?: number
  sx?: SxProps<Theme>
}

/** A centred card for sign-in, sign-up and recovery screens: slots only, no shell. */
export function AuthTemplate({
  ui,
  logo,
  title,
  subtitle,
  children,
  footer,
  toasts,
  maxWidth = 420,
  sx,
}: AuthTemplateProps) {
  return (
    <Box
      {...uiProps(ui ?? 'auth-template')}
      component="main"
      sx={[
        {
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          p: 2,
          bgcolor: 'background.default',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {logo}
      <Paper variant="outlined" sx={{ width: '100%', maxWidth, p: { xs: 2, sm: 4 } }}>
        {title && (
          <Typography variant="h5" component="h1" gutterBottom>
            {title}
          </Typography>
        )}
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {subtitle}
          </Typography>
        )}
        {children}
      </Paper>
      {footer}
      {toasts}
    </Box>
  )
}
