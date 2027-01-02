import React from 'react'
import { Stack, Typography } from '@mui/material'

import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { TrackerLink } from '../../molecules/shared'
import type { WaitingOnYouPanelProps } from '../../types'
import { describeReadyCount, describeWaitingOnYou } from '../inputLogic'

/**
 * The user steps ready for the user across their epics, on the inbox: how many
 * and in which epics, each linking to the epic's User Actions card. Nothing
 * when none is ready.
 */
export function WaitingOnYouPanel({ waiting, className }: WaitingOnYouPanelProps) {
  if (!waiting.ready) return null
  return (
    <div data-ui="waiting-on-you-panel" className={className}>
      <SectionPanel
        title="User actions waiting on you"
        aside={describeWaitingOnYou(waiting.ready, waiting.epics.length)}
      >
        <Typography variant="caption" color="text.secondary">
          Steps only you can do whose guide is ready and whose prerequisites are closed.
        </Typography>
        <Stack
          component="ul"
          aria-label="Epics with user actions ready"
          gap={0.5}
          sx={{ m: 0, p: 0, listStyle: 'none' }}
        >
          {waiting.epics.map((e) => (
            <Stack
              component="li"
              key={e.key}
              aria-label={e.key}
              direction="row"
              gap={1.5}
              alignItems="baseline"
              flexWrap="wrap"
            >
              <TrackerLink to={e.href}>{e.title}</TrackerLink>
              <Typography variant="caption" color="text.secondary">
                {describeReadyCount(e.ready)}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </SectionPanel>
    </div>
  )
}
