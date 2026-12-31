import React, { type ReactNode } from 'react'
import {
  Box,
  Checkbox,
  InputAdornment,
  Skeleton,
  SvgIcon,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
  type SxProps,
  type Theme,
} from '@mui/material'

import { uiProps } from '../../atoms/Ui'
import { EmptyState } from '../../molecules/EmptyState'
import { ErrorState } from '../../molecules/ErrorState'

const SearchIcon = () => (
  <SvgIcon fontSize="small" aria-hidden>
    <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14" />
  </SvgIcon>
)

export type SortOrder = 'asc' | 'desc'

export interface DataTableColumn<T> {
  /** The column id: the sort key, and the last part of the `data-ui` of its header and cells. */
  key: string
  header: string
  /** Renders the cell; without it the row's `key` property is shown as text. */
  render?: (row: T) => ReactNode
  sortable?: boolean
  align?: 'left' | 'right' | 'center'
  width?: number | string
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  getRowId: (row: T) => string
  /** Total rows on the server, for the pager. */
  total: number
  /** 1-based page. */
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  pageSizeOptions?: number[]
  search?: string
  /** A search box shows when set. */
  onSearchChange?: (query: string) => void
  searchPlaceholder?: string
  sort?: string
  order?: SortOrder
  onSortChange?: (sort: string, order: SortOrder) => void
  /** Trailing actions column. */
  rowActions?: (row: T) => ReactNode
  /** Right-aligned toolbar slot (a "New" button). */
  toolbar?: ReactNode
  loading?: boolean
  /** Skeleton rows shown while loading. */
  loadingRows?: number
  emptyMessage?: string
  emptyDescription?: string
  /** The backing query failed: an inline error with Retry replaces the rows. */
  error?: boolean
  onRetry?: () => void
  /** With `selectedIds` a leading checkbox column appears; selection is controlled. */
  selectedIds?: Set<string>
  onToggleRow?: (id: string) => void
  onToggleAllRows?: (pageRowIds: string[]) => void
  /** Shown in a bar above the table while a row is selected. */
  bulkActions?: ReactNode
  /** Root `data-ui`; rows, cells and headers derive from it (the `dataTable` kit). */
  ui?: string
  sx?: SxProps<Theme>
  className?: string
}

const cellValue = <T,>(row: T, key: string): ReactNode => {
  const value = (row as Record<string, unknown>)[key]
  return value == null ? '' : String(value)
}

/**
 * The portal's list table: toolbar with search, sortable typed columns, row
 * actions, loading, error and empty rows, optional selection and a pager. The
 * parent owns the server-side state; the table only renders it.
 */
export const DataTable = <T,>({
  columns,
  rows,
  getRowId,
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50],
  search,
  onSearchChange,
  searchPlaceholder = 'Search…',
  sort,
  order = 'asc',
  onSortChange,
  rowActions,
  toolbar,
  loading = false,
  loadingRows = 3,
  emptyMessage = 'No results',
  emptyDescription,
  error = false,
  onRetry,
  selectedIds,
  onToggleRow,
  onToggleAllRows,
  bulkActions,
  ui = 'data-table',
  sx,
  className,
}: DataTableProps<T>) => {
  const selectable = Boolean(selectedIds)
  const colCount = columns.length + (rowActions ? 1 : 0) + (selectable ? 1 : 0)
  const pageRowIds = rows.map(getRowId)
  const selectedOnPage = selectedIds ? pageRowIds.filter((id) => selectedIds.has(id)).length : 0
  const selectedCount = selectedIds?.size ?? 0
  const showRows = !loading && !error

  const handleSort = (key: string) => {
    onSortChange?.(key, sort === key && order === 'asc' ? 'desc' : 'asc')
  }

  return (
    <Box
      {...uiProps(ui)}
      className={className}
      sx={sx}
      data-status={loading ? 'loading' : error ? 'error' : rows.length === 0 ? 'empty' : 'ready'}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        sx={{ mb: 2 }}
      >
        {onSearchChange ? (
          <TextField
            size="small"
            value={search ?? ''}
            placeholder={searchPlaceholder}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={{ minWidth: 260 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            inputProps={{ 'aria-label': 'Search', ...uiProps(`${ui}.search`) }}
          />
        ) : (
          <Box />
        )}
        {toolbar}
      </Stack>

      {selectable && bulkActions && selectedCount > 0 && (
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          sx={{ mb: 2, px: 2, py: 1, borderRadius: 1, bgcolor: 'action.selected' }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {selectedCount} selected
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          {bulkActions}
        </Stack>
      )}

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {selectable && (
                <TableCell padding="checkbox">
                  <Checkbox
                    size="small"
                    checked={pageRowIds.length > 0 && selectedOnPage === pageRowIds.length}
                    indeterminate={selectedOnPage > 0 && selectedOnPage < pageRowIds.length}
                    onChange={() => onToggleAllRows?.(pageRowIds)}
                    inputProps={{ 'aria-label': 'Select all on page' }}
                  />
                </TableCell>
              )}
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  align={col.align}
                  sx={{ width: col.width, fontWeight: 600 }}
                  {...uiProps(`${ui}.header.${col.key}`)}
                >
                  {col.sortable && onSortChange ? (
                    <TableSortLabel
                      active={sort === col.key}
                      direction={sort === col.key ? order : 'asc'}
                      onClick={() => handleSort(col.key)}
                    >
                      {col.header}
                    </TableSortLabel>
                  ) : (
                    col.header
                  )}
                </TableCell>
              ))}
              {rowActions && <TableCell align="right" sx={{ width: 56 }} />}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading &&
              Array.from({ length: loadingRows }, (_, i) => (
                <TableRow key={i} {...uiProps(`${ui}.loading`)}>
                  <TableCell colSpan={colCount}>
                    <Skeleton variant="text" />
                  </TableCell>
                </TableRow>
              ))}
            {error && !loading && (
              <TableRow>
                <TableCell colSpan={colCount} sx={{ border: 0 }}>
                  <ErrorState dense onRetry={onRetry} ui={`${ui}.error`} />
                </TableCell>
              </TableRow>
            )}
            {showRows && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={colCount} sx={{ border: 0 }}>
                  <EmptyState
                    dense
                    title={emptyMessage}
                    description={emptyDescription}
                    ui={`${ui}.empty`}
                  />
                </TableCell>
              </TableRow>
            )}
            {showRows &&
              rows.map((row, index) => {
                const id = getRowId(row)
                const selected = selectedIds?.has(id) ?? false
                return (
                  <TableRow key={id} hover selected={selected} {...uiProps(`${ui}.row`)}>
                    {selectable && (
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={selected}
                          onChange={() => onToggleRow?.(id)}
                          inputProps={{ 'aria-label': `Select row ${id}` }}
                        />
                      </TableCell>
                    )}
                    {columns.map((col) => (
                      <TableCell
                        key={col.key}
                        align={col.align}
                        {...uiProps(`${ui}.cell.${index}.${col.key}`)}
                      >
                        {col.render ? col.render(row) : cellValue(row, col.key)}
                      </TableCell>
                    ))}
                    {rowActions && <TableCell align="right">{rowActions(row)}</TableCell>}
                  </TableRow>
                )
              })}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={total}
        page={Math.max(0, page - 1)}
        rowsPerPage={pageSize}
        onPageChange={(_, next) => onPageChange(next + 1)}
        onRowsPerPageChange={(e) => onPageSizeChange(parseInt(e.target.value, 10))}
        rowsPerPageOptions={pageSizeOptions}
      />
    </Box>
  )
}
