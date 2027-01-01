import React from 'react'
import { Box, LinearProgress, Paper, Stack, Typography } from '@mui/material'

import { AppLink } from '../../../components/atoms/AppLink'
import { TonePill } from '../../../components/atoms/TonePill'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { formatDate } from '../../format'
import { STATUS_PILL } from '../../labels'
import type { EpicCardProps } from '../../types'

/** One epic in the list: title (links to its report), status, description, slice progress. */
export function EpicCard({ epic, className }: EpicCardProps) {
  const { total, done } = epic.slices
  const percent = total ? Math.round((done / total) * 100) : 0
  const { label, tone } = STATUS_PILL[epic.status]
  const href = `/epics/${epic.key}`
  return (
    <Paper
      component="article"
      data-ui="epic-card"
      className={className}
      aria-labelledby={`epic-${epic.key}`}
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        gap={2}
        flexWrap="wrap"
      >
        <Stack gap={0.5} sx={{ minWidth: 0 }}>
          <AppLink
            to={href}
            id={`epic-${epic.key}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <Typography variant="h3" component="span" sx={{ textWrap: 'balance' }}>
              {epic.title}
            </Typography>
          </AppLink>
          <Typography variant="caption" sx={{ fontFamily: (t) => t.tokens.font?.mono }}>
            {epic.key} · updated {formatDate(epic.updatedAt)}
          </Typography>
        </Stack>
        <TonePill tone={tone} label={label} />
      </Stack>

      {epic.description ? (
        <Typography sx={{ maxWidth: '72ch' }}>
          <InlineMarkdown source={epic.description} />
        </Typography>
      ) : (
        <Typography color="text.secondary" fontStyle="italic">
          No description.
        </Typography>
      )}

      <Stack direction="row" alignItems="center" gap={1.5}>
        <Box sx={{ flex: 1, maxWidth: 280 }}>
          <LinearProgress
            variant="determinate"
            value={percent}
            aria-label={`${done} of ${total} slices done`}
            sx={(t) => ({
              height: 6,
              borderRadius: 3,
              bgcolor: t.tokens.status?.plan?.background,
              '& .MuiLinearProgress-bar': { bgcolor: t.tokens.status?.done?.main, borderRadius: 3 },
            })}
          />
        </Box>
        <Typography variant="caption" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {done} of {total} slices done
        </Typography>
      </Stack>

      <Box>
        <AppLink to={href} aria-label={`Open the ${epic.title} report`}>
          Open report →
        </AppLink>
      </Box>
    </Paper>
  )
}
