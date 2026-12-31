import React, { useId, type ReactNode } from 'react'
import { Box, Paper, Stack, Typography, type SxProps, type Theme } from '@mui/material'

export interface SectionPanelProps {
  /** `section` is the tracker's panel (heading, aside on the right); `dashboard` is the portal's outlined, full-height panel. */
  variant?: 'section' | 'dashboard'
  /** Heading. Optional in the `dashboard` variant, which then renders only its content. */
  title?: string
  /** `dashboard` only: a line under the title. */
  subtitle?: string
  /** Right-hand slot of the header: a summary (`section`) or controls (`dashboard`). */
  aside?: ReactNode
  children?: ReactNode
  sx?: SxProps<Theme>
  className?: string
}

/** The visual panel frame: a titled surface with a header and its content. */
export function SectionPanel({
  variant = 'section',
  title,
  subtitle,
  aside,
  children,
  sx,
  className,
}: SectionPanelProps) {
  const id = useId()
  if (variant === 'dashboard') {
    return (
      <Paper
        data-ui="section-panel"
        variant="outlined"
        className={className}
        sx={[
          { p: 2.5, height: '100%', display: 'flex', flexDirection: 'column' },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {title && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h6" noWrap>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="body2" color="text.secondary" noWrap>
                  {subtitle}
                </Typography>
              )}
            </Box>
            {aside && <Box sx={{ flexShrink: 0 }}>{aside}</Box>}
          </Box>
        )}
        {children}
      </Paper>
    )
  }
  return (
    <Paper
      data-ui="section-panel"
      component="section"
      aria-labelledby={title ? id : undefined}
      className={className}
      sx={[
        { p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0 },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="baseline"
        gap={2}
        flexWrap="wrap"
      >
        <Typography variant="h3" id={id} sx={{ fontSize: 18, fontWeight: 600 }}>
          {title}
        </Typography>
        {aside && (
          <Typography variant="caption" color="text.secondary" component="div">
            {aside}
          </Typography>
        )}
      </Stack>
      {children}
    </Paper>
  )
}
