import React from 'react'
import { Stack, Typography } from '@mui/material'

import { EpicCard } from '../../molecules/EpicCard'
import { monoFont } from '../../molecules/shared'
import type { EpicListProps } from '../../types'
import { EPIC_ORDER, summariseEpics } from './summarise'

/** Every epic as a card, active work first, then by key. */
export function EpicList({ epics, className }: EpicListProps) {
  if (!epics.length) {
    return (
      <Typography color="text.secondary" className={className}>
        No epics yet. Import one with <code>epic import epics/&lt;key&gt;</code>.
      </Typography>
    )
  }
  const sorted = [...epics].sort(
    (a, b) =>
      EPIC_ORDER.indexOf(a.status) - EPIC_ORDER.indexOf(b.status) || a.key.localeCompare(b.key),
  )
  return (
    <Stack gap={2} className={className} data-ui="epic-list">
      <Typography variant="caption" sx={{ fontFamily: monoFont }}>
        {summariseEpics(epics)}
      </Typography>
      <Stack component="ul" gap={2} sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {sorted.map((e) => (
          <li key={e.key}>
            <EpicCard epic={e} />
          </li>
        ))}
      </Stack>
    </Stack>
  )
}
