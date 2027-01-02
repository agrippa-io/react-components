import React from 'react'
import { Alert, Stack, Typography } from '@mui/material'

import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { TrackerLink } from '../../molecules/shared'
import type { AttentionPanelProps } from '../../types/groupA'

const SEVERITY = { error: 'error', warning: 'warning', info: 'info' } as const

/**
 * What needs a look on the stage, most urgent first (the service orders
 * them): blocked or failing steps, failed or silent jobs, open blockers,
 * stale or over-estimate steps, idle ready steps. Each opens its step.
 */
export function AttentionPanel({ items, className }: AttentionPanelProps) {
  const errors = items.filter((a) => a.level === 'error').length
  return (
    <SectionPanel
      title="Needs attention"
      className={className}
      aside={
        items.length
          ? `${items.length} signal${items.length === 1 ? '' : 's'}${errors ? ` · ${errors} stopping work` : ''}`
          : undefined
      }
    >
      {!items.length && (
        <Typography variant="caption">
          Nothing needs attention: no blocked or failing steps, no silent jobs.
        </Typography>
      )}
      <Stack gap={1} component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {items.map((a, i) => (
          <li key={`${a.code}-${i}`} data-code={a.code}>
            <Alert
              severity={SEVERITY[a.level]}
              sx={{ py: 0.25 }}
              action={
                a.href ? (
                  <TrackerLink
                    to={a.href}
                    sx={{ fontSize: 13, whiteSpace: 'nowrap', alignSelf: 'center', mr: 1 }}
                  >
                    Open step
                  </TrackerLink>
                ) : undefined
              }
            >
              <InlineMarkdown source={a.message} />
            </Alert>
          </li>
        ))}
      </Stack>
    </SectionPanel>
  )
}
