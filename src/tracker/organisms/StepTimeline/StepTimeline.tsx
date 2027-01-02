import React from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { formatDateTime } from '../../format'
import { TrackerLink, monoFont } from '../../molecules/shared'
import type { ToneKey } from '../../types/common'
import type { StepTimelineProps } from '../../types/groupA'

const TONE: Record<string, ToneKey> = {
  blocker: 'blocked',
  failed: 'blocked',
  decision: 'review',
  review: 'review',
  commit: 'done',
  finished: 'done',
  test: 'done',
  status: 'wip',
  started: 'wip',
  progress: 'wip',
}

/**
 * Everything that happened while the step was implemented, newest first:
 * step events, tracker writes and run events. On the stage page (`epicKey`
 * set) entries carry the step they are about, linked to its page.
 */
export function StepTimeline({
  entries,
  title = 'Step events',
  empty,
  epicKey,
  className,
}: StepTimelineProps) {
  const newestFirst = [...entries].reverse()
  return (
    <SectionPanel
      title={title}
      aside={
        entries.length ? `${entries.length} event${entries.length === 1 ? '' : 's'}` : undefined
      }
      className={className}
    >
      {!entries.length && (
        <Typography variant="caption">
          {empty ?? (
            <>
              Nothing recorded yet. Agents add events with{' '}
              <code>epic event &lt;epic&gt; &lt;item&gt; &quot;…&quot;</code>.
            </>
          )}
        </Typography>
      )}
      <Box component="ol" aria-label={title} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {newestFirst.map((e, i) => {
          const tone = TONE[e.kind] ?? 'plan'
          return (
            <Stack
              key={e.id}
              component="li"
              direction="row"
              gap={1.5}
              data-source={e.source}
              data-kind={e.kind}
            >
              <Stack alignItems="center" sx={{ pt: '6px' }}>
                <Box
                  sx={(t) => ({
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    bgcolor: t.tokens.status?.[tone]?.main,
                    flex: '0 0 auto',
                  })}
                />
                {i < newestFirst.length - 1 && (
                  <Box sx={{ width: 2, flex: 1, bgcolor: 'divider', my: 0.5 }} />
                )}
              </Stack>
              <Stack gap={0.25} sx={{ pb: 2, minWidth: 0 }}>
                <Stack direction="row" gap={1} alignItems="baseline" flexWrap="wrap">
                  <Typography
                    variant="overline"
                    sx={(t) => ({ color: t.tokens.status?.[tone]?.main, lineHeight: 1.4 })}
                  >
                    {e.kind}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatDateTime(e.at)}
                    {e.actor ? ` · ${e.actor}` : ''} · {e.source}
                  </Typography>
                  {e.step && epicKey && (
                    <TrackerLink
                      to={`/steps/${epicKey}:${e.step}`}
                      sx={{ fontFamily: monoFont, fontSize: 12 }}
                    >
                      {e.step}
                    </TrackerLink>
                  )}
                </Stack>
                <Typography sx={{ overflowWrap: 'anywhere' }}>
                  <InlineMarkdown source={e.message} />
                </Typography>
              </Stack>
            </Stack>
          )
        })}
      </Box>
    </SectionPanel>
  )
}
