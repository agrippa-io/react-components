import React from 'react'
import { render, screen } from '@testing-library/react'

import { JsonViewer, toPrettyJson } from './JsonViewer'

describe('JsonViewer', () => {
  it('pretty-prints a value', () => {
    render(<JsonViewer value={{ a: 1 }} label="Payload" />)
    expect(screen.getByRole('region', { name: 'Payload' }).textContent).toBe('{\n  "a": 1\n}')
  })

  it('shows the empty text for null and undefined', () => {
    render(<JsonViewer value={null} label="Payload" emptyText="Nothing" />)
    expect(screen.getByRole('note')).toHaveTextContent('Nothing')
  })

  it('survives values JSON cannot hold', () => {
    const cycle: Record<string, unknown> = {}
    cycle.self = cycle
    expect(toPrettyJson(cycle)).toBe('[object Object]')
    expect(toPrettyJson(() => 1)).toContain('=>')
  })
})
