import React from 'react'
import { Stack, Typography } from '@mui/material'

import { PhaseCard } from '../../molecules/PhaseCard'
import type { PhasePlanProps } from '../../types'

/** The recommended order of open epics, with the rules that produced it. */
export function PhasePlan({ plan, className }: PhasePlanProps) {
  const { weights } = plan
  return (
    <Stack gap={3} data-ui="phase-plan" className={className}>
      <Typography color="text.secondary" sx={{ maxWidth: '72ch' }}>
        Prerequisites come first: when an open epic names another open epic, it builds on it. Among
        the epics that are ready, the order favours the ones that unblock others (+{weights.unlock}{' '}
        each), ship shared code (+{weights.leveragePerEpic} per other open epic), are nearly done
        (up to +{weights.progress}) or have items in review (+{weights.review} each); blocked items
        count against ({weights.blocked} each).
      </Typography>
      {plan.recommendations.length ? (
        <Stack
          component="ol"
          gap={2}
          sx={{ listStyle: 'none', m: 0, p: 0 }}
          aria-label="Recommended order"
        >
          {plan.recommendations.map((r) => (
            <li key={r.epic.key}>
              <PhaseCard rec={r} />
            </li>
          ))}
        </Stack>
      ) : (
        <Typography>
          {plan.closed.length ? 'Every epic is done. Nothing to order.' : 'No epics yet.'}
        </Typography>
      )}
      {plan.closed.length > 0 && (
        <Typography variant="caption">
          Not included (done or left out): {plan.closed.join(', ')}
        </Typography>
      )}
    </Stack>
  )
}
