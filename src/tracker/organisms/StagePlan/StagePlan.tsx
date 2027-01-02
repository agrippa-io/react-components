import React from 'react'
import { Box, Paper, Stack, Typography } from '@mui/material'

import { SectionPanel } from '../../../components/molecules/SectionPanel'
import {
  PILL_SX,
  TrackerLink,
  TrackerStatusPill,
  accentColor,
  monoFont,
  pageSurface,
  statusColor,
} from '../../molecules/shared'
import { STATUS_PILL } from '../../labels'
import type { StagePlanProps } from '../../types/groupA'

/** Stretches a link over its positioned card, so the whole card opens it. */
const stretched = {
  '&::after': { content: '""', position: 'absolute', inset: 0 },
  '&:focus-visible': { outline: 'none' },
} as const

/**
 * The execution plan: the stage's step graph as waves. Steps in a wave can
 * run in parallel; waves run in order. Ready steps (open, every prerequisite
 * closed) are marked: they are what a stage shell starts next. Each step's
 * card links to its details.
 */
export function StagePlan({ plan, steps, className }: StagePlanProps) {
  const byKey = new Map(steps.map((s) => [s.key, s]))
  const ready = steps.filter((s) => s.ready)
  return (
    <SectionPanel
      title="Plan"
      className={className}
      aside={
        plan.length
          ? `${plan.length} wave${plan.length === 1 ? '' : 's'} · ${ready.length ? `ready now: ${ready.map((s) => s.key).join(', ')}` : 'nothing ready to start'}`
          : undefined
      }
    >
      {!plan.length && <Typography variant="caption">No steps to plan yet.</Typography>}
      <Box
        sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', pb: 0.5 }}
        role="list"
        aria-label="Waves"
      >
        {plan.map((w) => (
          <Paper
            key={w.wave}
            variant="outlined"
            role="listitem"
            aria-label={`Wave ${w.wave}`}
            sx={{
              p: 1.5,
              minWidth: 200,
              flex: '1 0 200px',
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
              <Typography variant="overline" sx={{ lineHeight: 1.4 }}>
                Wave {w.wave} · {w.mode}
              </Typography>
              <TrackerStatusPill status={w.status} sx={PILL_SX} />
            </Stack>
            {w.steps.map((key) => {
              const s = byKey.get(key)
              const tone = STATUS_PILL[s?.status ?? 'planned'].tone
              const isReady = Boolean(s?.ready)
              return (
                <Box
                  key={key}
                  data-ready={isReady}
                  sx={(t) => ({
                    position: 'relative',
                    borderLeft: 3,
                    borderColor: statusColor(t, tone),
                    pl: 1,
                    py: 0.25,
                    borderRadius: 0.5,
                    ...(s && {
                      '&:hover': { bgcolor: pageSurface(t) },
                      '&:focus-within': {
                        outline: `2px solid ${accentColor(t)}`,
                        outlineOffset: 1,
                      },
                    }),
                  })}
                >
                  <Stack direction="row" gap={0.75} alignItems="baseline" flexWrap="wrap">
                    {s ? (
                      <TrackerLink
                        to={s.href}
                        sx={{ ...stretched, fontFamily: monoFont, fontSize: 13 }}
                      >
                        {key}
                      </TrackerLink>
                    ) : (
                      <Typography component="span" sx={{ fontFamily: monoFont, fontSize: 13 }}>
                        {key}
                      </Typography>
                    )}
                    {isReady && (
                      <Typography
                        variant="caption"
                        sx={(t) => ({ color: statusColor(t, 'done'), fontWeight: 600 })}
                      >
                        ready
                      </Typography>
                    )}
                  </Stack>
                  {s && (
                    <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                      {s.title}
                    </Typography>
                  )}
                  {s && s.dependsOn.length > 0 && (
                    <Typography variant="caption" color="text.secondary">
                      after {s.dependsOn.join(', ')}
                    </Typography>
                  )}
                </Box>
              )
            })}
          </Paper>
        ))}
      </Box>
    </SectionPanel>
  )
}
