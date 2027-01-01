import React from 'react'
import { MenuItem, Stack, TextField, Typography } from '@mui/material'

import type { EstimateControlsProps } from '../../types/groupA'

export type { EstimateControlsProps }

/** Pick the Claude model and effort the estimates assume. Controlled: the host remembers the choice. */
export function EstimateControls({
  model,
  effort,
  models,
  efforts,
  perStepLabel,
  onModelChange,
  onEffortChange,
  className,
}: EstimateControlsProps) {
  return (
    <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap" className={className}>
      <TextField
        select
        size="small"
        label="Model"
        value={model}
        sx={{ minWidth: 200 }}
        onChange={(e) => onModelChange(e.target.value)}
        SelectProps={{ renderValue: (v) => models.find((m) => m.id === v)?.name ?? String(v) }}
      >
        {models.map((m) => (
          <MenuItem key={m.id} value={m.id}>
            <Stack>
              <span>{m.name}</span>
              {m.note && <Typography variant="caption">{m.note}</Typography>}
            </Stack>
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        label="Effort"
        value={effort}
        sx={{ minWidth: 140 }}
        onChange={(e) => onEffortChange(e.target.value)}
      >
        {efforts.map((e) => (
          <MenuItem key={e.id} value={e.id}>
            {e.name}
          </MenuItem>
        ))}
      </TextField>
      <Typography variant="caption">≈ {perStepLabel} per step</Typography>
    </Stack>
  )
}
