import React, { type ReactNode } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'

import { uiProps } from '../../atoms/Ui'

export interface ListPageTemplateProps {
  /** The page header (a `PageHeader`). */
  header: ReactNode
  /** The filter row above the table (a `FilterBar`); left out when absent. */
  filters?: ReactNode
  /** The table (a `DataTable`), or a state in its place. */
  children: ReactNode
  ui?: string
}

/** A list page: header, filters, then the table. Slots only; the page owns its data. */
export function ListPageTemplate({ header, filters, children, ui }: ListPageTemplateProps) {
  return (
    <Stack component="main" gap={2} {...uiProps(ui ?? 'list-page-template')}>
      {header}
      {filters && <Box data-slot="filters">{filters}</Box>}
      <Box data-slot="table" sx={{ minWidth: 0 }}>
        {children}
      </Box>
    </Stack>
  )
}
