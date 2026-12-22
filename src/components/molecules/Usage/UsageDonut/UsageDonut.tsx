import React from 'react'
import { Box, Typography } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'

export type UsageDonutLevel = 'low' | 'moderate' | 'high' | 'over'

export interface UsageDonutProps {
  /** Share of the window used, as a percent (0 to 100, or above when over the limit). */
  percent: number
  /** Ring diameter in px (default 40). */
  size?: number
  /** Ring thickness in px (default 5). */
  thickness?: number
  /** Centre label; defaults to the rounded percent, e.g. `42%`. Pass `null` for none. */
  centerLabel?: React.ReactNode | null
  /** Accessible name, e.g. `Usage this month`. */
  label?: string
  sx?: SxProps<Theme>
}

/** The tier of a percent: under 50, 50 to under 80, 80 to 100, over 100. */
export const usageDonutLevel = (percent: number): UsageDonutLevel => {
  if (percent > 100) return 'over'
  if (percent >= 80) return 'high'
  if (percent >= 50) return 'moderate'
  return 'low'
}

const LEVEL_COLOR: Record<UsageDonutLevel, string> = {
  low: 'success.main',
  moderate: 'info.main',
  high: 'warning.main',
  over: 'error.main',
}

/**
 * A small ring showing the percent of a window used, with a centre label,
 * coloured by threshold: under 50% green, 50 to 80% blue, 80 to 100% amber,
 * over 100% red (ai-provider-spend-1 6.1).
 */
export const UsageDonut = ({
  percent,
  size = 40,
  thickness = 5,
  centerLabel,
  label = 'Usage',
  sx,
}: UsageDonutProps) => {
  const value = Number.isFinite(percent) ? Math.max(0, percent) : 0
  const level = usageDonutLevel(value)
  const rounded = Math.round(value)
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  const dash = (Math.min(100, value) / 100) * circumference
  const text = centerLabel === undefined ? `${rounded}%` : centerLabel

  return (
    <Box
      role="img"
      aria-label={`${label}: ${rounded}% used`}
      data-level={level}
      sx={[
        { position: 'relative', display: 'inline-flex', width: size, height: size },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={thickness}
          stroke="currentColor"
          opacity={0.15}
        />
        <Box
          component="circle"
          data-testid="usage-donut-arc"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={thickness}
          strokeLinecap="butt"
          strokeDasharray={`${dash} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          sx={{ stroke: (theme: Theme) => resolve(theme, LEVEL_COLOR[level]) }}
        />
      </svg>
      {text !== null && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography
            component="span"
            sx={{ fontSize: Math.max(8, size * 0.26), fontWeight: 600, lineHeight: 1 }}
          >
            {text}
          </Typography>
        </Box>
      )}
    </Box>
  )
}

const resolve = (theme: Theme, path: string): string => {
  const [name, shade] = path.split('.') as ['success' | 'info' | 'warning' | 'error', 'main']
  return theme.palette[name][shade]
}
