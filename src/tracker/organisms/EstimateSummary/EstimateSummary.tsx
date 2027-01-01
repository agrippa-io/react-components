import React from 'react'
import { Box, Paper, Stack, Typography } from '@mui/material'

import { EstimateControls } from '../../molecules/EstimateControls'
import type { EstimateSummaryProps } from '../../types'

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <Stack gap={0.25} sx={{ minWidth: 120 }}>
      <Typography variant="overline" color="text.secondary">
        {label}
      </Typography>
      <Typography
        sx={(t) => ({
          fontFamily: t.tokens.font?.condensed,
          fontWeight: 600,
          fontSize: 28,
          lineHeight: 1.1,
          fontVariantNumeric: 'tabular-nums',
        })}
      >
        {value}
      </Typography>
    </Stack>
  )
}

/** Open epics, open steps and the estimated time to finish them, with the model and effort picker. */
export function EstimateSummary({
  summary,
  assumptions,
  controls,
  className,
}: EstimateSummaryProps) {
  return (
    <Paper
      component="section"
      aria-label="Estimate"
      data-ui="estimate-summary"
      className={className}
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <EstimateControls {...controls} />
      <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        <Figure label="Open epics" value={String(summary.openEpics)} />
        <Figure label="Open steps" value={String(summary.openSteps)} />
        <Figure label="Time to complete" value={`≈ ${summary.timeToComplete}`} />
      </Box>
      <Typography variant="caption" sx={{ maxWidth: '80ch' }}>
        Rough planning estimate of agent working time, before review and CI waits:{' '}
        {assumptions.baseMinutesPerStep} min per step for Claude Opus 5.5 at medium effort, ×{' '}
        {assumptions.modelFactor} for {assumptions.modelName}, × {assumptions.effortFactor} for{' '}
        {assumptions.effortName.toLowerCase()} effort. A step is an open item in an open slice, or
        an open slice with no open items. Days are 24 h of agent time.
      </Typography>
    </Paper>
  )
}
