import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { RunFilters } from './RunFilters'

describe('RunFilters', () => {
  it('picks a state, and unpicks it when pressed again', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <RunFilters value={{}} onChange={onChange} epics={['b', 'a']} className="x" />,
    )
    fireEvent.click(screen.getByText('Failed'))
    expect(onChange).toHaveBeenCalledWith({ state: 'failed' })
    expect(screen.queryByText('Clear filters')).toBeNull()
    rerender(<RunFilters value={{ state: 'failed' }} onChange={onChange} epics={[]} />)
    fireEvent.click(screen.getByText('Failed'))
    expect(onChange).toHaveBeenLastCalledWith({ state: undefined })
  })

  it('picks an epic, offers one only the URL knows, and clears', () => {
    const onChange = vi.fn()
    render(<RunFilters value={{ epic: 'zz' }} onChange={onChange} epics={['b', 'a']} />)
    fireEvent.mouseDown(screen.getByRole('combobox'))
    const list = within(screen.getByRole('listbox'))
    expect(list.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'All epics',
      'a',
      'b',
      'zz',
    ])
    fireEvent.click(list.getByText('a'))
    expect(onChange).toHaveBeenLastCalledWith({ epic: 'a' })
    fireEvent.mouseDown(screen.getByRole('combobox'))
    fireEvent.click(within(screen.getByRole('listbox')).getByText('All epics'))
    expect(onChange).toHaveBeenLastCalledWith({ epic: undefined })
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(onChange).toHaveBeenLastCalledWith({})
  })
})
