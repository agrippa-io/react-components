import React, { type ReactNode } from 'react'
import {
  Card as MuiCard,
  CardActions,
  CardContent,
  Typography,
  type SxProps,
  type Theme,
} from '@mui/material'

export interface CardProps {
  /** Heading, optional. */
  title?: string
  /** Muted text under the heading. */
  description?: string
  /** The body. */
  children?: ReactNode
  /** Footer slot, e.g. buttons. */
  actions?: ReactNode
  /** Outlined (default) or raised. */
  variant?: 'outlined' | 'elevation'
  /** Emitted as `data-testid`, so a product keeps its test id. */
  testId?: string
  sx?: SxProps<Theme>
  className?: string
}

/** A bordered card: optional title and description, a body and a footer of actions. */
export function Card({
  title,
  description,
  children,
  actions,
  variant = 'outlined',
  testId,
  sx,
  className,
}: CardProps) {
  return (
    <MuiCard data-ui="card" data-testid={testId} variant={variant} className={className} sx={sx}>
      <CardContent>
        {title && (
          <Typography variant="h3" gutterBottom>
            {title}
          </Typography>
        )}
        {description && (
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {description}
          </Typography>
        )}
        {children}
      </CardContent>
      {actions && <CardActions>{actions}</CardActions>}
    </MuiCard>
  )
}
