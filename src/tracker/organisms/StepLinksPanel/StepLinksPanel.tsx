import React from 'react'
import { Stack, Typography } from '@mui/material'

import { ExternalLink } from '../../../components/atoms/ExternalLink'
import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { TrackerLink, monoFont } from '../../molecules/shared'
import type { LinkItem, StepLinksPanelProps } from '../../types/groupA'

const GROUPS: { kind: LinkItem['kind']; label: string }[] = [
  { kind: 'pr', label: 'Pull requests' },
  { kind: 'release', label: 'Releases' },
  { kind: 'doc', label: 'Docs' },
  { kind: 'other', label: 'Other' },
]

/** PRs, releases and docs, grouped by kind. On the stage page each names the step it came from. */
export function StepLinksPanel({ links, className }: StepLinksPanelProps) {
  return (
    <SectionPanel title="PRs & releases" className={className}>
      {!links.length && <Typography variant="caption">No PRs or releases linked yet.</Typography>}
      {GROUPS.map((g) => {
        const own = links.filter((l) => l.kind === g.kind)
        if (!own.length) return null
        return (
          <Stack key={g.kind} gap={0.5} aria-label={g.label} role="group">
            <Typography variant="overline" color="text.secondary">
              {g.label}
            </Typography>
            {own.map((l) => (
              <Stack
                key={`${l.step?.key ?? ''}:${l.url}`}
                direction="row"
                gap={1}
                alignItems="baseline"
                flexWrap="wrap"
              >
                <ExternalLink href={l.url} sx={{ fontFamily: monoFont, fontSize: 14 }}>
                  {l.label}
                </ExternalLink>
                {l.state && (
                  <Typography variant="caption" color="text.secondary">
                    {l.state}
                  </Typography>
                )}
                {l.ciRun && (
                  <ExternalLink
                    href={l.ciRun.href}
                    aria-label={`ci-ok run ${l.ciRun.number} for ${l.label}`}
                    sx={{ fontSize: 12 }}
                  >
                    ci run #{l.ciRun.number}
                  </ExternalLink>
                )}
                {l.step && (
                  <TrackerLink
                    to={`/steps/${l.step.stepId}`}
                    sx={{ fontSize: 12, color: 'text.secondary' }}
                  >
                    {l.step.key}
                  </TrackerLink>
                )}
              </Stack>
            ))}
          </Stack>
        )
      })}
    </SectionPanel>
  )
}
