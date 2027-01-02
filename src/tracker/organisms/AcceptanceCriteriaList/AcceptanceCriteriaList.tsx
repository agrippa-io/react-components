import React from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { SectionPanel } from '../../../components/molecules/SectionPanel'
import type { AcceptanceCriteriaListProps } from '../../types/groupA'

/** The step's acceptance criteria as a checklist (read-only: agents tick them with `epic criterion … --met`). */
export function AcceptanceCriteriaList({ criteria, className }: AcceptanceCriteriaListProps) {
  const met = criteria.filter((c) => c.met).length
  return (
    <SectionPanel
      title="Acceptance criteria"
      aside={criteria.length ? `${met} of ${criteria.length} met` : undefined}
      className={className}
    >
      {!criteria.length && <Typography variant="caption">No acceptance criteria yet.</Typography>}
      <Stack component="ul" gap={1} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {criteria.map((c) => (
          <Stack
            key={c.text}
            component="li"
            direction="row"
            gap={1.25}
            alignItems="flex-start"
            data-met={c.met}
          >
            <Box
              aria-label={c.met ? 'Met' : 'Not met'}
              role="img"
              sx={(t) => ({
                flex: '0 0 auto',
                width: 18,
                height: 18,
                mt: '2px',
                borderRadius: 0.75,
                display: 'grid',
                placeItems: 'center',
                fontSize: 12,
                fontWeight: 700,
                border: 1.5,
                borderColor: c.met ? t.tokens.status?.done?.main : 'divider',
                color: t.tokens.status?.done?.main,
                bgcolor: c.met ? t.tokens.status?.done?.background : 'transparent',
              })}
            >
              {c.met ? '✓' : ''}
            </Box>
            <Typography sx={{ color: c.met ? 'text.secondary' : 'text.primary' }}>
              <InlineMarkdown source={c.text} />
            </Typography>
          </Stack>
        ))}
      </Stack>
    </SectionPanel>
  )
}
