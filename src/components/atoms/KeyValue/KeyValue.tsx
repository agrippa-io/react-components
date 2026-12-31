import React, { type ReactNode } from 'react'
import { TableCell, TableRow, type SxProps, type Theme } from '@mui/material'

import { uiProps } from '../Ui'

export interface KeyValueProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** The key, a row header. */
  label: ReactNode
  /** The value. */
  children?: ReactNode
  /** Width of the label column. */
  labelWidth?: string | number
  sx?: SxProps<Theme>
  className?: string
}

/** One label and value row of a details table. Render it inside a `Table` body. */
export function KeyValue({
  label,
  children,
  labelWidth = '40%',
  ui,
  sx,
  className,
}: KeyValueProps) {
  return (
    <TableRow {...uiProps(ui ?? 'key-value')} sx={sx} className={className}>
      <TableCell component="th" scope="row" sx={{ width: labelWidth }}>
        {label}
      </TableCell>
      <TableCell>{children}</TableCell>
    </TableRow>
  )
}
