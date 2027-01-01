import React from 'react'
import { Stack, Typography } from '@mui/material'

import { TrackerLink, TrackerStatusPill, monoFont } from '../shared'
import type { StageRefListProps } from '../../types/groupA'

/** Linked stages (prerequisites, dependents) with their status, each opening its own stage page. */
export function StageRefList({ label, stages, className }: StageRefListProps) {
  if (!stages.length) return null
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
      {stages.map((s) => (
        <Stack key={s.stageId} direction="row" gap={0.75} alignItems="center">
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
