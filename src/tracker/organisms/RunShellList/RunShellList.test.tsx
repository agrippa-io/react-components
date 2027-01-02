import React from 'react'
import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { buildRunShellListProps } from '../../fixtures'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { RunShellList } from './RunShellList'

describe('RunShellList', () => {
  it('groups the runs under kept headings, marks the selected one and says None for an empty group', () => {
    renderTracker(<RunShellList {...buildRunShellListProps()} className="x" />)
    expect(screen.getByRole('navigation', { name: 'Runs' })).toBeTruthy()
    for (const name of ['Blocked', 'Running', 'Idle', 'Complete'])
      expect(screen.getByRole('list', { name })).toBeTruthy()
    expect(within(screen.getByRole('list', { name: 'Idle' })).getByText('None')).toBeTruthy()
    const selected = screen.getByRole('button', { current: true })
    expect(selected.textContent).toContain('Run run-0002')
    expect(selected.textContent).toContain('started 40m ago · 3 sessions · 2 open')
  })

  it('selects a run on click, measuring to the real clock without a now', () => {
    const onSelect = vi.fn()
    const props = buildRunShellListProps()
    renderTracker(<RunShellList {...props} now={undefined} selectedId={null} onSelect={onSelect} />)
    fireEvent.click(screen.getAllByRole('button')[0])
    expect(onSelect).toHaveBeenCalledWith('run-0001-abcdef12')
    expect(screen.queryByRole('button', { current: true })).toBeNull()
  })
})
