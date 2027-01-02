import React, { useId, useState } from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { StatusPill } from '../../../components/atoms/StatusPill'
import { TonePill } from '../../../components/atoms/TonePill'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { SectionPanel } from '../../../components/molecules/SectionPanel'
import {
  PILL_SX,
  SESSION_STATE_PILL,
  TrackerExpandButton,
  TrackerLink,
  TrackerStatusPill,
  monoFont,
} from '../../molecules/shared'
import type { UserActionItem, UserActionsPanelProps } from '../../types/groupC'

/** The panel's anchor: the stage header's "n user actions ready" badge links to it. */
export const USER_ACTIONS_ANCHOR = 'user-actions'

const SESSION_TONES = Object.fromEntries(
  Object.entries(SESSION_STATE_PILL).map(([k, v]) => [k, v.tone]),
)

/**
 * The stage's user steps: what only a person can do, in the order given (ready
 * ones first). Each row: the step, its status, whether it can be done now or
 * what it waits on, where its guide came from and how far it got. Nothing when
 * the stage has no user steps.
 */
export function UserActionsPanel({
  actions,
  summary,
  renderGuide,
  className,
}: UserActionsPanelProps) {
  if (!actions.length) return null
  const aside = [
    summary.ready ? `${summary.ready} ready` : null,
    `${summary.open} open`,
    summary.guideMissing ? `${summary.guideMissing} without a ready guide` : null,
  ]
    .filter(Boolean)
    .join(' · ')
  return (
    <Box id={USER_ACTIONS_ANCHOR} className={className} sx={{ scrollMarginTop: 80 }}>
      <SectionPanel title="User actions" aside={aside}>
        <Typography variant="caption" color="text.secondary">
          Steps only you can do. Each has a guide to follow; it is ready once the steps it waits on
          are closed and the guide is written.
        </Typography>
        <Stack
          component="ul"
          aria-label="User actions"
          gap={1}
          sx={{ m: 0, p: 0, listStyle: 'none' }}
        >
          {actions.map((a) => (
            <UserActionRow key={a.stepId} action={a} renderGuide={renderGuide} />
          ))}
        </Stack>
      </SectionPanel>
    </Box>
  )
}

function UserActionRow({
  action: a,
  renderGuide,
}: {
  action: UserActionItem
  renderGuide: UserActionsPanelProps['renderGuide']
}) {
  const [open, setOpen] = useState(false)
  const guideId = useId()
  const progress = a.guideProgress && a.guideProgress.total > 0 ? a.guideProgress : null
  return (
    <Box
      component="li"
      data-step={a.stepKey}
      data-readiness={a.readiness}
      sx={(t) => ({
        border: `1px solid ${t.palette.divider}`,
        borderRadius: 1,
        px: 1.5,
        py: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
      })}
    >
      <Stack direction="row" gap={1.5} alignItems="baseline" flexWrap="wrap">
        <TrackerLink to={a.stepHref} sx={{ fontFamily: monoFont, fontWeight: 600 }}>
          {a.stepKey}
        </TrackerLink>
        <Typography component="span" sx={{ flex: '1 1 24ch', minWidth: 0 }}>
          <InlineMarkdown source={a.title} />
        </Typography>
        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
          <TrackerStatusPill status={a.status} sx={PILL_SX} />
          <TonePill sx={PILL_SX} tone={a.readinessTone} label={a.readinessLabel} />
        </Stack>
      </Stack>
      <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap">
        <Typography variant="caption" color="text.secondary" data-testid="guide-source">
          {a.guideText}
        </Typography>
        {progress && (
          <Typography
            variant="caption"
            aria-label={`Guide progress: ${progress.done} of ${progress.total} sections`}
            sx={{ fontFamily: monoFont }}
          >
            {progress.done} / {progress.total}
          </Typography>
        )}
        {a.walkthrough && (
          <Stack direction="row" gap={0.75} alignItems="center">
            <TrackerLink to={a.walkthrough.href} sx={{ fontSize: 13 }}>
              Walkthrough
            </TrackerLink>
            <StatusPill
              status={a.walkthrough.state}
              tones={SESSION_TONES}
              label={SESSION_STATE_PILL[a.walkthrough.state].label}
              sx={PILL_SX}
            />
          </Stack>
        )}
        {renderGuide && a.hasGuide && (
          <TrackerExpandButton expanded={open} onToggle={() => setOpen(!open)} controls={guideId}>
            <Typography component="span" variant="body2" sx={{ fontWeight: 500 }}>
              {open ? 'Hide guide' : 'Open guide'}
            </Typography>
          </TrackerExpandButton>
        )}
      </Stack>
      {open && renderGuide && (
        <Box
          id={guideId}
          sx={(t) => ({ mt: 1, pt: 1.5, borderTop: `1px solid ${t.palette.divider}` })}
        >
          {renderGuide(a)}
        </Box>
      )}
    </Box>
  )
}
