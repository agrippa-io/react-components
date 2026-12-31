import React, { type ReactNode } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'

import { uiProps } from '../../atoms/Ui'

export interface DashboardTemplateProps {
  /** The page header (a `PageHeader`). */
  header: ReactNode
  /** The panels (`SectionPanel`, `StatTile`); each is one grid cell. */
  children: ReactNode
  /** Panel columns from `md` up; one column below. Default 3. */
  columns?: 1 | 2 | 3 | 4
  ui?: string
}

/** A dashboard: header, then a responsive grid of panels. */
export function DashboardTemplate({ header, children, columns = 3, ui }: DashboardTemplateProps) {
  return (
    <Stack component="main" gap={2} {...uiProps(ui ?? 'dashboard-template')}>
      {header}
      <Box
        data-slot="panels"
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: columns > 1 ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)',
            md: `repeat(${columns}, minmax(0, 1fr))`,
          },
        }}
      >
        {children}
      </Box>
    </Stack>
  )
}
