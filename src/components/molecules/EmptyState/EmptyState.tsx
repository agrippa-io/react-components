import React, { type ReactNode } from 'react'
import { Box, Button, Typography, type SxProps, type Theme } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface EmptyStateProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  title: string
  description?: string
  icon?: ReactNode
  action?: { label: string; onClick: () => void }
  /** Compact variant for a table body or a panel. */
  dense?: boolean
  sx?: SxProps<Theme>
  className?: string
}

/** A consistent "nothing here yet", with an optional call to action. */
export function EmptyState({
  title,
  description,
  icon,
  action,
  dense = false,
  ui,
  sx,
  className,
}: EmptyStateProps) {
  return (
    <Box
      {...uiProps(ui ?? 'empty-state')}
      className={className}
      sx={[{ textAlign: 'center', py: dense ? 3 : 6, px: 2 }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {icon && <Box sx={{ color: 'text.disabled', mb: 1, '& svg': { fontSize: 40 } }}>{icon}</Box>}
      <Typography
        variant={dense ? 'body2' : 'h3'}
        color={dense ? 'text.secondary' : 'text.primary'}
        gutterBottom={!dense}
      >
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420, mx: 'auto' }}>
          {description}
        </Typography>
      )}
      {action && (
        <Button variant="outlined" size="small" sx={{ mt: 2 }} onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </Box>
  )
}
