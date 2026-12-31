import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { DataTable, type DataTableProps } from './DataTable'
import { SimpleTable } from '../SimpleTable'

interface Row {
  id: string
  name: string
  note?: string | null
}
const rows: Row[] = [
  { id: 'a', name: 'Ada', note: null },
  { id: 'b', name: 'Bob', note: 'x' },
]

const base = (over: Partial<DataTableProps<Row>> = {}): DataTableProps<Row> => ({
  columns: [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'note', header: 'Note', render: (r) => <b>{r.note ?? '-'}</b> },
  ],
  rows,
  getRowId: (r) => r.id,
  total: 40,
  page: 2,
  pageSize: 10,
  onPageChange: vi.fn(),
  onPageSizeChange: vi.fn(),
  ...over,
})

const q = (id: string) => document.querySelector(`[data-ui="${id}"]`)

describe('DataTable', () => {
  it('renders rows with kit ids and cell values', () => {
    render(<DataTable {...base()} />)
    expect(document.querySelectorAll('[data-ui="data-table.row"]').length).toBe(2)
    expect(q('data-table.cell.0.name')?.textContent).toBe('Ada')
    expect(q('data-table.cell.1.note')?.textContent).toBe('x')
    expect(q('data-table')?.getAttribute('data-status')).toBe('ready')
  })

  it('shows an empty cell for a missing value', () => {
    render(<DataTable {...base({ columns: [{ key: 'note', header: 'Note' }] })} />)
    expect(q('data-table.cell.0.note')?.textContent).toBe('')
    expect(q('data-table.cell.1.note')?.textContent).toBe('x')
  })

  it('sorts: first asc, then flips', () => {
    const onSortChange = vi.fn()
    const { rerender } = render(<DataTable {...base({ onSortChange })} />)
    fireEvent.click(screen.getByText('Name'))
    expect(onSortChange).toHaveBeenLastCalledWith('name', 'asc')
    rerender(<DataTable {...base({ onSortChange, sort: 'name', order: 'asc' })} />)
    fireEvent.click(screen.getByText('Name'))
    expect(onSortChange).toHaveBeenLastCalledWith('name', 'desc')
  })

  it('leaves a header plain without onSortChange', () => {
    render(<DataTable {...base()} />)
    expect(screen.getByText('Name').closest('span.MuiTableSortLabel-root')).toBeNull()
  })

  it('searches, shows a toolbar and row actions', () => {
    const onSearchChange = vi.fn()
    render(
      <DataTable
        {...base({
          onSearchChange,
          search: 'a',
          toolbar: <button>New</button>,
          rowActions: (r) => <i>act-{r.id}</i>,
        })}
      />,
    )
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'z' } })
    expect(onSearchChange).toHaveBeenCalledWith('z')
    expect(screen.getByText('New')).toBeTruthy()
    expect(screen.getByText('act-a')).toBeTruthy()
  })

  it('searches with no search value yet', () => {
    render(<DataTable {...base({ onSearchChange: vi.fn() })} />)
    expect((screen.getByLabelText('Search') as HTMLInputElement).value).toBe('')
  })

  it('pages with a 1-based page', () => {
    const props = base()
    render(<DataTable {...props} />)
    fireEvent.click(screen.getByLabelText('Go to next page'))
    expect(props.onPageChange).toHaveBeenCalledWith(3)
    fireEvent.mouseDown(screen.getByRole('combobox'))
    fireEvent.click(screen.getByRole('option', { name: '25' }))
    expect(props.onPageSizeChange).toHaveBeenCalledWith(25)
  })

  it('shows loading rows instead of data', () => {
    render(<DataTable {...base({ loading: true, loadingRows: 2 })} />)
    expect(document.querySelectorAll('[data-ui="data-table.loading"]').length).toBe(2)
    expect(document.querySelectorAll('[data-ui="data-table.row"]').length).toBe(0)
    expect(q('data-table')?.getAttribute('data-status')).toBe('loading')
  })

  it('shows the error with retry', () => {
    const onRetry = vi.fn()
    render(<DataTable {...base({ error: true, onRetry })} />)
    fireEvent.click(screen.getByText('Retry'))
    expect(onRetry).toHaveBeenCalled()
    expect(q('data-table')?.getAttribute('data-status')).toBe('error')
  })

  it('shows the empty state', () => {
    render(<DataTable {...base({ rows: [], emptyDescription: 'Add one' })} ui="users" />)
    expect(q('users.empty')).not.toBeNull()
    expect(screen.getByText('No results')).toBeTruthy()
    expect(q('users')?.getAttribute('data-status')).toBe('empty')
  })

  it('selects rows and shows bulk actions', () => {
    const onToggleRow = vi.fn()
    const onToggleAllRows = vi.fn()
    const { rerender } = render(
      <DataTable
        {...base({
          selectedIds: new Set(['a']),
          onToggleRow,
          onToggleAllRows,
          bulkActions: <u>Del</u>,
        })}
      />,
    )
    expect(screen.getByText('1 selected')).toBeTruthy()
    fireEvent.click(screen.getByLabelText('Select row b'))
    expect(onToggleRow).toHaveBeenCalledWith('b')
    fireEvent.click(screen.getByLabelText('Select all on page'))
    expect(onToggleAllRows).toHaveBeenCalledWith(['a', 'b'])
    rerender(<DataTable {...base({ selectedIds: new Set(['a', 'b']), bulkActions: <u>Del</u> })} />)
    expect((screen.getByLabelText('Select all on page') as HTMLInputElement).checked).toBe(true)
    rerender(<DataTable {...base({ selectedIds: new Set(), rows: [] })} />)
    expect((screen.getByLabelText('Select all on page') as HTMLInputElement).checked).toBe(false)
  })

  it('ignores selection events without handlers', () => {
    render(<DataTable {...base({ selectedIds: new Set() })} />)
    fireEvent.click(screen.getByLabelText('Select row a'))
    fireEvent.click(screen.getByLabelText('Select all on page'))
  })
})

describe('SimpleTable', () => {
  const cols = [
    { key: 'name', header: 'Name' },
    { key: 'note', header: 'Note', render: (r: Row) => <b>{r.note ?? '-'}</b> },
  ]

  it('renders rows and handles a row click', () => {
    const onRowClick = vi.fn()
    render(
      <SimpleTable
        columns={cols}
        rows={rows}
        getRowId={(r) => r.id}
        onRowClick={onRowClick}
        dense
      />,
    )
    expect(q('simple-table.cell.0.name')?.textContent).toBe('Ada')
    fireEvent.click(q('simple-table.cell.1.name') as Element)
    expect(onRowClick).toHaveBeenCalledWith(rows[1])
  })

  it('works as a static table and renders a default cell for null', () => {
    render(
      <SimpleTable columns={[{ key: 'note', header: 'N' }]} rows={rows} getRowId={(r) => r.id} />,
    )
    expect(q('simple-table.cell.0.note')?.textContent).toBe('')
  })

  it('shows the empty message', () => {
    render(
      <SimpleTable
        columns={cols}
        rows={[]}
        getRowId={(r: Row) => r.id}
        emptyMessage="None"
        ui="t"
      />,
    )
    expect(screen.getByText('None')).toBeTruthy()
    expect(q('t.empty')).not.toBeNull()
  })

  it('uses the default empty message', () => {
    render(<SimpleTable columns={cols} rows={[]} getRowId={(r: Row) => r.id} />)
    expect(screen.getByText('Nothing here yet')).toBeTruthy()
  })
})
