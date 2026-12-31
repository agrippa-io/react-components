import React from 'react'
import { Paper, Typography, type SxProps, type Theme } from '@mui/material'

export interface StatTileProps {
  label: string
  /** The headline value, already formatted. */
  value: string
  /** Muted line under the value. */
  detail?: string
  sx?: SxProps<Theme>
  className?: string
}

/** An outlined tile with one headline number. Lay several out in a row or a `Stack`. */
export function StatTile({ label, value, detail, sx, className }: StatTileProps) {
  return (
    <Paper
      data-ui="stat-tile"
      variant="outlined"
      className={className}
      sx={[{ p: 2, flex: 1, minWidth: 160 }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5" component="p" sx={{ fontWeight: 600 }}>
        {value}
      </Typography>
      {detail && (
        <Typography variant="caption" color="text.secondary">
          {detail}
        </Typography>
      )}
    </Paper>
  )
}
