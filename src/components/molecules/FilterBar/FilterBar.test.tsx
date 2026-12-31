import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { FilterBar } from './FilterBar'

const filters = [
  { key: 'q', label: 'Search' },
  { key: 'status', label: 'Status', options: [{ value: 'open', label: 'Open' }] },
]

describe('FilterBar', () => {
  it('reports text changes, shows chips for set values and clears', () => {
    const onChange = vi.fn()
    const onClear = vi.fn()
    render(
      <FilterBar
        filters={filters}
        values={{ q: 'abc', status: 'open' }}
        onChange={onChange}
        onClear={onClear}
        ui="fb"
      />,
    )
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'abcd' } })
    expect(onChange).toHaveBeenCalledWith('q', 'abcd')
    expect(screen.getByText('Status: Open')).toBeTruthy()
    expect(screen.getByText('Search: abc')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onClear).toHaveBeenCalled()
    expect(document.querySelector('[data-ui="fb"]')).not.toBeNull()
  })

  it('removes a filter from its chip', () => {
    const onChange = vi.fn()
    render(<FilterBar filters={filters} values={{ q: 'abc' }} onChange={onChange} />)
    fireEvent.click(document.querySelector('.MuiChip-deleteIcon') as Element)
    expect(onChange).toHaveBeenCalledWith('q', '')
  })

  it('shows no chips or Clear when nothing is set', () => {
    render(<FilterBar filters={filters} values={{}} onChange={vi.fn()} onClear={vi.fn()} />)
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()
  })
})
