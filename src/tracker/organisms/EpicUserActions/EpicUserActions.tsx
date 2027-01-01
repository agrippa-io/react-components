import React from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { TonePill } from '../../../components/atoms/TonePill'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { TrackerLink, monoFont } from '../../molecules/shared'
import type { EpicUserActionItem, EpicUserActionsProps } from '../../types'

/** The anchor of the card, and of each stage's own User Actions panel. */
export const USER_ACTIONS_ANCHOR = 'user-actions'

function Row({ action: a }: { action: EpicUserActionItem }) {
  const progress =
    a.guideProgress && a.guideProgress.total > 0
      ? `${a.guideProgress.done} / ${a.guideProgress.total}`
      : null
  return (
    <Stack
      component="li"
      data-step={a.key}
      direction="row"
      gap={1.5}
      alignItems="baseline"
      flexWrap="wrap"
      sx={{ pl: 1 }}
    >
      <TrackerLink
        to={`/steps/${a.stepId}`}
        sx={(t) => ({ fontFamily: monoFont(t), fontWeight: 600 })}
      >
        {a.key}
      </TrackerLink>
      <Typography component="span" sx={{ flex: '1 1 24ch', minWidth: 0 }}>
        <InlineMarkdown source={a.title} />
      </Typography>
      {progress && (
        <Typography
          variant="caption"
          aria-label={`Guide progress: ${progress.replace(' / ', ' of ')} sections`}
          sx={(t) => ({ fontFamily: monoFont(t) })}
        >
          {progress}
        </Typography>
      )}
      <TonePill tone={a.readinessTone} label={a.readinessLabel} />
    </Stack>
  )
}

/**
 * The epic's open user steps by stage: what only a person can do, ready ones
 * first. Each stage links to its User Actions panel (`/stages/<stage>#user-actions`),
 * each step to its page. Nothing when the epic has no open user step.
 */
export function EpicUserActions({
  summary,
  groups,
  loading = false,
  error,
  className,
}: EpicUserActionsProps) {
  if (!summary.open) return null
  const aside = [
    summary.ready ? `${summary.ready} ready` : null,
    `${summary.open} open`,
    summary.guideMissing ? `${summary.guideMissing} without a ready guide` : null,
  ]
    .filter(Boolean)
    .join(' · ')
  return (
    <Box id={USER_ACTIONS_ANCHOR} className={className} sx={{ scrollMarginTop: 140 }}>
      <SectionPanel title="User actions" aside={aside}>
        <Typography variant="caption" color="text.secondary">
          Steps only you can do, by stage. Open a stage to follow a step&apos;s guide.
        </Typography>
        {error && (
          <Typography variant="body2" color="error" role="alert">
            Could not load the user actions: {error}
          </Typography>
        )}
        {loading && !groups.length && (
          <Typography variant="body2" color="text.secondary">
            Loading the user actions…
          </Typography>
        )}
        {groups.map((g) => (
          <Stack key={g.stageId} component="section" aria-label={`Stage ${g.key}`} gap={0.75}>
            <Stack direction="row" gap={1} alignItems="baseline" flexWrap="wrap">
              <TrackerLink
                to={`/stages/${g.stageId}#${USER_ACTIONS_ANCHOR}`}
                sx={{ fontWeight: 600 }}
              >
                {`Stage ${g.key}: ${g.title}`}
              </TrackerLink>
              <Typography variant="caption" color="text.secondary">
                {[g.ready ? `${g.ready} ready` : null, `${g.actions.length} open`]
                  .filter(Boolean)
                  .join(' · ')}
              </Typography>
            </Stack>
            <Stack
              component="ul"
              aria-label={`User actions in stage ${g.key}`}
              gap={0.5}
              sx={{ m: 0, p: 0, listStyle: 'none' }}
            >
              {g.actions.map((a) => (
                <Row key={a.stepId} action={a} />
              ))}
            </Stack>
          </Stack>
        ))}
      </SectionPanel>
    </Box>
  )
}
