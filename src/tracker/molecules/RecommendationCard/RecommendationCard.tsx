import React, { useState } from 'react'
import { Box, Button, Chip, Paper, Stack, Typography } from '@mui/material'

import { CATEGORY_LABEL, PRIORITY_PILL } from '../../labels'
import type { RecommendationCardProps } from '../../types'

/** Repos shown before "Show all". */
const REPO_PREVIEW = 6

/** One recommendation: priority, what and why, the steps, and the repos it covers. */
export function RecommendationCard({ rec, className }: RecommendationCardProps) {
  const [allRepos, setAllRepos] = useState(false)
  const { label, tone } = PRIORITY_PILL[rec.priority]
  const repos = allRepos ? rec.repos : rec.repos.slice(0, REPO_PREVIEW)
  return (
    <Paper
      component="article"
      data-ui="recommendation-card"
      className={className}
      aria-labelledby={`rec-${rec.id}`}
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.25 }}
    >
      <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
        <Box
          component="span"
          sx={(t) => ({
            px: 1,
            py: 0.5,
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 500,
            lineHeight: 1,
            color: t.tokens.status?.[tone]?.main,
            bgcolor: t.tokens.status?.[tone]?.background,
          })}
        >
          {label} priority
        </Box>
        <Typography variant="caption" color="text.secondary">
          {CATEGORY_LABEL[rec.category]} · {rec.area}
        </Typography>
      </Stack>
      <Typography id={`rec-${rec.id}`} variant="h3" component="h3">
        {rec.title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {rec.rationale}
      </Typography>
      <Box
        component="ol"
        sx={{ m: 0, pl: 2.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}
      >
        {rec.steps.map((s) => (
          <Typography key={s} component="li" variant="body2">
            {s}
          </Typography>
        ))}
      </Box>
      <Stack direction="row" gap={0.75} flexWrap="wrap" alignItems="center" aria-label="Repos">
        {repos.map((r) => (
          <Chip
            key={r}
            label={r}
            size="small"
            variant="outlined"
            sx={(t) => ({ fontFamily: t.tokens.font?.mono, fontSize: 11 })}
          />
        ))}
        {rec.repos.length > REPO_PREVIEW && (
          <Button size="small" aria-expanded={allRepos} onClick={() => setAllRepos((v) => !v)}>
            {allRepos ? 'Show fewer' : `Show all ${rec.repos.length}`}
          </Button>
        )}
      </Stack>
    </Paper>
  )
}
