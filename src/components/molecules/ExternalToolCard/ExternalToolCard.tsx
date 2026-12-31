import React from 'react'
import { Box, Button } from '@mui/material'
import { Typography } from '@mui/material'

import { Card } from '../Card'

export interface ExternalToolCardProps {
  name: string
  /** The tool's URL; the card renders nothing when it is unset (a link-out is hidden). */
  url?: string
  description?: string
  /** Shown under the name. */
  note?: string
}

/** A link-out to a tool that runs on the developer's machine (Grafana, Tilt, ...). */
export function ExternalToolCard({
  name,
  url,
  description,
  note = 'Opens a local tool',
}: ExternalToolCardProps) {
  if (!url) return null
  return (
    <Card testId="external-tool-card" title={name} description={description}>
      <Typography variant="caption" color="text.secondary" component="p">
        {note}
      </Typography>
      <Box sx={{ mt: 1.5 }}>
        <Button
          variant="outlined"
          size="small"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${name}`}
        >
          Open {name}
        </Button>
      </Box>
    </Card>
  )
}
