import React from 'react'
import { render, screen } from '@testing-library/react'

import { DiffView, diffLines } from './DiffView'

describe('diffLines', () => {
  it('marks added, removed and unchanged lines', () => {
    expect(diffLines('a\nb\nc', 'a\nx\nc')).toEqual([
      { kind: 'same', text: 'a' },
      { kind: 'remove', text: 'b' },
      { kind: 'add', text: 'x' },
      { kind: 'same', text: 'c' },
    ])
  })

  it('handles empty sides', () => {
    expect(diffLines('', 'a')).toEqual([{ kind: 'add', text: 'a' }])
    expect(diffLines('a', '')).toEqual([{ kind: 'remove', text: 'a' }])
    expect(diffLines('', '')).toEqual([])
  })

  it('handles trailing additions and removals', () => {
    expect(diffLines('a', 'a\nb').map((l) => l.kind)).toEqual(['same', 'add'])
    expect(diffLines('a\nb', 'a').map((l) => l.kind)).toEqual(['same', 'remove'])
  })
})

describe('DiffView', () => {
  it('renders +/- markers', () => {
    const { container } = render(<DiffView before={'k\na'} after={'k\nb'} label="Change" />)
    expect(screen.getByRole('region', { name: 'Change' })).toBeTruthy()
    expect(container.querySelector('[data-diff="remove"]')).toHaveTextContent('- a')
    expect(container.querySelector('[data-diff="same"]')).toHaveTextContent('k')
    expect(container.querySelector('[data-diff="add"]')).toHaveTextContent('+ b')
  })
})
