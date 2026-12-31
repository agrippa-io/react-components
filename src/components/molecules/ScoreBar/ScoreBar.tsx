import React from 'react'
import { Box, Typography, type SxProps, type Theme } from '@mui/material'

export type ScoreTone = 'success' | 'warning' | 'error'

/** Clamps to a whole number from 0 to 100; anything not finite is 0. */
export const clampScore = (score: number): number =>
  Number.isFinite(score) ? Math.min(100, Math.max(0, Math.round(score))) : 0

/** 80 and up is good, 50 and up needs work, below that is poor. */
export const scoreTone = (score: number): ScoreTone => {
  const s = clampScore(score)
  return s >= 80 ? 'success' : s >= 50 ? 'warning' : 'error'
}

export interface ScoreBarProps {
  /** What is scored. */
  label: string
  /** 0 to 100; clamped. */
  score: number
  /** `medium` is a taller bar and larger label, for overall scores. */
  size?: 'small' | 'medium'
  sx?: SxProps<Theme>
  className?: string
}

/** A labelled 0 to 100 bar coloured by score. Exposed as a meter; the number is printed, never only drawn. */
export function ScoreBar({ label, score, size = 'small', sx, className }: ScoreBarProps) {
  const value = clampScore(score)
  const height = size === 'medium' ? 10 : 6
  const tone = scoreTone(value)
  return (
    <Box
      data-ui="score-bar"
      className={className}
      sx={[
        {
          display: 'grid',
          gridTemplateColumns: 'minmax(96px, 200px) 1fr 3ch',
          alignItems: 'center',
          columnGap: 1.5,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Typography variant={size === 'medium' ? 'subtitle2' : 'body2'} noWrap title={label}>
        {label}
      </Typography>
      <Box
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value} of 100`}
        sx={{ height, borderRadius: height / 2, bgcolor: 'action.hover', overflow: 'hidden' }}
      >
        <Box sx={{ width: `${value}%`, height: '100%', bgcolor: (t) => t.palette[tone].main }} />
      </Box>
      <Typography
        variant="body2"
        sx={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}
        aria-hidden
      >
        {value}
      </Typography>
    </Box>
  )
}
