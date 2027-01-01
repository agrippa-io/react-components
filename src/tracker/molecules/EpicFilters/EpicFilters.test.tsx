import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { EpicFilters } from './EpicFilters'

const epics = [
  { status: 'done' as const },
  { status: 'done' as const },
  { status: 'blocked' as const },
]

describe('EpicFilters', () => {
  it('counts each state and toggles one', () => {
    const onChange = vi.fn()
    render(
      <EpicFilters
        epics={epics}
        value={{ q: '', status: [] }}
        onChange={onChange}
        shown={3}
        className="x"
      />,
    )
    expect(screen.getByText('Done 2')).toBeTruthy()
    expect((screen.getByText('Planned 0').closest('div') as HTMLElement).className).toContain(
      'Mui-disabled',
    )
    fireEvent.click(screen.getByText('Done 2'))
    expect(onChange).toHaveBeenCalledWith({ q: '', status: ['done'] })
    expect(screen.queryByText(/Showing/)).toBeNull()
  })

  it('types a search, untoggles, shows the tally and clears', () => {
    const onChange = vi.fn()
    render(
      <EpicFilters
        epics={epics}
        value={{ q: 'a', status: ['done'] }}
        onChange={onChange}
        shown={2}
      />,
    )
    fireEvent.change(screen.getByLabelText('Search epics'), { target: { value: 'ab' } })
    expect(onChange).toHaveBeenLastCalledWith({ q: 'ab', status: ['done'] })
    fireEvent.click(screen.getByText('Done 2'))
    expect(onChange).toHaveBeenLastCalledWith({ q: 'a', status: [] })
    expect(screen.getByText('Showing 2 of 3 epics')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(onChange).toHaveBeenLastCalledWith({ q: '', status: [] })
  })
})
