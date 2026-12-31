import React from 'react'
import { render, screen } from '@testing-library/react'

import { ProgressFigure, TallyBar } from './ProgressFigure'

describe('ProgressFigure', () => {
  it('renders label, value and note', () => {
    render(<ProgressFigure label="Done" value="12" note="of 20" tone="warn" />)
    expect(screen.getByText('Done')).toBeTruthy()
    expect(screen.getByText('12')).toBeTruthy()
    expect(screen.getByText('of 20')).toBeTruthy()
  })

  it('omits the note', () => {
    render(<ProgressFigure label="Done" value="12" />)
    expect(screen.queryByText('of 20')).toBeNull()
  })
})

describe('TallyBar', () => {
  it('shows done of total and a note', () => {
    render(<TallyBar label="Criteria" done={2} total={4} note="half" />)
    expect(screen.getByText('2 / 4 · half')).toBeTruthy()
    expect(screen.getByRole('progressbar', { name: 'Criteria: 2 of 4' })).toHaveAttribute(
      'aria-valuenow',
      '50',
    )
  })

  it('says none yet for an empty total', () => {
    render(<TallyBar label="Tests" done={0} total={0} />)
    expect(screen.getByText('none yet')).toBeTruthy()
  })

  it('accepts sx as an object or an array', () => {
    const { container, rerender } = render(<ProgressFigure label="A" value="1" sx={{ p: 1 }} />)
    expect(container.firstChild).toBeTruthy()
    rerender(<ProgressFigure label="A" value="1" sx={[{ p: 1 }]} />)
    expect(container.firstChild).toBeTruthy()
  })
})
