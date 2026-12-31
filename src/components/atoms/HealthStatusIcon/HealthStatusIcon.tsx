import React from 'react'

import { Box, Tooltip, type BoxProps, type Theme } from '@mui/material'

export type HealthStatus = 'healthy' | 'unstable' | 'unavailable' | 'inactive'

export interface HealthStatusIconProps extends Omit<BoxProps, 'children'> {
  /** When undefined the override is not active: the icon is drawn as `inactive`. */
  status?: HealthStatus
  /** Text for each status (tooltip and accessible name); English by default. */
  labels?: Partial<Record<HealthStatus, string>>
}

export const HEALTH_LABELS: Record<HealthStatus, string> = {
  healthy: 'Healthy',
  unstable: 'Unstable',
  unavailable: 'Unavailable',
  inactive: 'Override not active',
}

// `theme.tokens.health` when the theme has it (the dev portal's does), else the status tones.
const colorOf = (theme: Theme, status: HealthStatus): string => {
  const named = (theme.tokens?.health as Partial<Record<HealthStatus, string>> | undefined)?.[
    status
  ]
  if (named) return named
  switch (status) {
    case 'healthy':
      return theme.palette.success.main
    case 'unstable':
      return theme.palette.warning.main
    case 'unavailable':
      return theme.palette.error.main
    default:
      return theme.palette.action.disabled
  }
}

/** A 12px dot for the health of the effective base URL: green, yellow, red, or grey when not active. */
export const HealthStatusIcon = ({ status, labels, sx, ...rest }: HealthStatusIconProps) => {
  const effective: HealthStatus = status ?? 'inactive'
  const label = labels?.[effective] ?? HEALTH_LABELS[effective]
  return (
    <Tooltip title={label} arrow>
      <Box
        aria-label={label}
        role="img"
        data-status={effective}
        {...rest}
        sx={[
          (theme: Theme) => ({
            width: 12,
            height: 12,
            borderRadius: '50%',
            backgroundColor: colorOf(theme, effective),
            boxShadow:
              effective === 'inactive' ? 'none' : `0 0 0 2px ${colorOf(theme, effective)}33`,
            flexShrink: 0,
          }),
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      />
    </Tooltip>
  )
}
