import React from 'react'
import { Stack, Typography } from '@mui/material'

import { TrackerLink, TrackerStatusPill, monoFont } from '../shared'
import type { StepRefListProps } from '../../types/groupA'

/** Linked steps (prerequisites, dependents, children) with their status, each opening its own step page. */
export function StepRefList({ label, steps, className }: StepRefListProps) {
  if (!steps.length) return null
  return (
    <Stack
      direction="row"
      gap={1}
      alignItems="center"
      flexWrap="wrap"
      component="div"
      role="group"
      aria-label={label}
      className={className}
    >
      <Typography variant="caption" color="text.secondary" sx={{ minWidth: 92 }}>
        {label}
      </Typography>
      {steps.map((s) => (
        <Stack key={s.stepId} direction="row" gap={0.75} alignItems="center">
          <TrackerLink to={s.href} sx={{ fontFamily: monoFont, fontSize: 13 }}>
            {s.key}
          </TrackerLink>
          <Typography variant="body2">{s.title}</Typography>
          <TrackerStatusPill status={s.status} />
        </Stack>
      ))}
    </Stack>
  )
}
