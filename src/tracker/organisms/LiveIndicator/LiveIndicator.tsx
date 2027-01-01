import React from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { formatDateTime } from '../../format'
import type { LiveIndicatorProps, LiveStateKey } from '../../types/groupB'
import type { ThemeTokens } from '../../../theme/definition'

const tokens = (t: unknown) => (t as { tokens?: ThemeTokens }).tokens

const LABEL: Record<LiveStateKey, string> = {
  connecting: 'Connecting…',
  live: 'Live',
  offline: 'Reconnecting…',
}

/** Whether the page is receiving live updates, and (when given) when the epic last changed. */
export function LiveIndicator({ state, updatedAt, className }: LiveIndicatorProps) {
  return (
    <Stack
      direction="row"
      gap={1}
      alignItems="center"
      role="status"
      aria-live="polite"
      className={className}
    >
      <Box
        aria-hidden="true"
        sx={(t) => ({
          width: 8,
          height: 8,
          borderRadius: '50%',
          bgcolor:
            state === 'live'
              ? (tokens(t)?.status?.done?.main ?? t.palette.success.main)
              : (tokens(t)?.status?.wip?.main ?? t.palette.warning.main),
        })}
      />
      <Typography variant="caption">
        {LABEL[state]}
        {updatedAt && ` · updated ${formatDateTime(updatedAt)}`}
      </Typography>
    </Stack>
  )
}
