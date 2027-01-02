import React from 'react'
import { Typography } from '@mui/material'

import { TrackerLink, monoFont } from '../../molecules/shared'
import type { StepLinkRef } from '../../types/groupA'

/** The step a row belongs to (the stage page's Step column); none means the stage's own. */
export function StepCell({ step }: { step: StepLinkRef | null | undefined }) {
  if (!step) {
    return (
      <Typography component="span" variant="caption">
        stage
      </Typography>
    )
  }
  return (
    <TrackerLink to={`/steps/${step.stepId}`} sx={{ fontFamily: monoFont, fontSize: 13 }}>
      {step.key}
    </TrackerLink>
  )
}
