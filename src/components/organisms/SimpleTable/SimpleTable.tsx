import React, { type ReactNode } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  type SxProps,
  type Theme,
} from '@mui/material'

import { uiProps } from '../../atoms/Ui'
import { EmptyState } from '../../molecules/EmptyState'

export interface SimpleTableColumn<T> {
  key: string
  header: string
  render?: (row: T) => ReactNode
  align?: 'left' | 'right' | 'center'
  width?: number | string
}

export interface SimpleTableProps<T> {
  columns: SimpleTableColumn<T>[]
  rows: T[]
  getRowId: (row: T) => string
  /** A row click; the row is then a pointer target. */
  onRowClick?: (row: T) => void
  dense?: boolean
  emptyMessage?: string
  /** Root `data-ui`; rows and cells derive from it as in `DataTable`. */
  ui?: string
  sx?: SxProps<Theme>
  className?: string
}

/** A plain table for a short list that needs no toolbar, sort or pager. */
export const SimpleTable = <T,>({
  columns,
  rows,
  getRowId,
  onRowClick,
  dense = false,
  emptyMessage = 'Nothing here yet',
  ui = 'simple-table',
  sx,
  className,
}: SimpleTableProps<T>) => (
  <TableContainer {...uiProps(ui)} className={className} sx={sx}>
    <Table size={dense ? 'small' : 'medium'}>
      <TableHead>
        <TableRow>
          {columns.map((col) => (
            <TableCell
              key={col.key}
              align={col.align}
              sx={{ width: col.width, fontWeight: 600 }}
              {...uiProps(`${ui}.header.${col.key}`)}
            >
              {col.header}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.length === 0 && (
          <TableRow>
            <TableCell colSpan={columns.length} sx={{ border: 0 }}>
              <EmptyState dense title={emptyMessage} ui={`${ui}.empty`} />
            </TableCell>
          </TableRow>
        )}
        {rows.map((row, index) => (
          <TableRow
            key={getRowId(row)}
            hover={Boolean(onRowClick)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            sx={onRowClick ? { cursor: 'pointer' } : undefined}
            {...uiProps(`${ui}.row`)}
          >
            {columns.map((col) => (
              <TableCell
                key={col.key}
                align={col.align}
                {...uiProps(`${ui}.cell.${index}.${col.key}`)}
              >
                {col.render
                  ? col.render(row)
                  : String((row as Record<string, unknown>)[col.key] ?? '')}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
)
