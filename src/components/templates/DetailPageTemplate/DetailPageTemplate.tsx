import React, { type ReactNode } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'

import { uiProps } from '../../atoms/Ui'

export interface DetailPageTemplateProps {
  /** The page header (a `PageHeader`). */
  header: ReactNode
  /** Full-width block under the header (a summary, an alert). */
  top?: ReactNode
  /** The wide column of the 2:1 grid. */
  main: ReactNode
  /** The narrow column of the 2:1 grid; it moves under `main` below `md`. */
  aside?: ReactNode
  /** Full-width block under the grid (history, related items). */
  bottom?: ReactNode
  ui?: string
}

/** A detail page: header, a full-width slot, a 2:1 grid, a full-width slot. */
export function DetailPageTemplate({
  header,
  top,
  main,
  aside,
  bottom,
  ui,
}: DetailPageTemplateProps) {
  return (
    <Stack component="main" gap={2} {...uiProps(ui ?? 'detail-page-template')}>
      {header}
      {top && <Box data-slot="top">{top}</Box>}
      <Box
        data-slot="grid"
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: aside ? '2fr 1fr' : 'minmax(0, 1fr)' },
        }}
      >
        <Stack data-slot="main" gap={2} sx={{ minWidth: 0 }}>
          {main}
        </Stack>
        {aside && (
          <Stack data-slot="aside" gap={2} sx={{ minWidth: 0 }}>
            {aside}
          </Stack>
        )}
      </Box>
      {bottom && <Box data-slot="bottom">{bottom}</Box>}
    </Stack>
  )
}
