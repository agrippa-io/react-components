import React from 'react'
import { render, screen } from '@testing-library/react'

import { ScoreBar, clampScore, scoreTone } from './ScoreBar'

describe('ScoreBar', () => {
  it('is a meter with the clamped score', () => {
    render(<ScoreBar label="Testing" score={140} />)
    const m = screen.getByRole('meter', { name: 'Testing' })
    expect(m).toHaveAttribute('aria-valuenow', '100')
    expect(m).toHaveAttribute('aria-valuetext', '100 of 100')
  })

  it('renders the medium size', () => {
    render(<ScoreBar label="Overall" score={50} size="medium" />)
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '50')
  })

  it('picks the tone by score', () => {
    expect(scoreTone(80)).toBe('success')
    expect(scoreTone(50)).toBe('warning')
    expect(scoreTone(49)).toBe('error')
  })

  it('clamps and treats non-finite as 0', () => {
    expect(clampScore(-5)).toBe(0)
    expect(clampScore(Number.NaN)).toBe(0)
    expect(clampScore(71.6)).toBe(72)
  })

  it('accepts sx as an object or an array', () => {
    const { container, rerender } = render(<ScoreBar label="A" score={1} sx={{ p: 1 }} />)
    expect(container.firstChild).toBeTruthy()
    rerender(<ScoreBar label="A" score={1} sx={[{ p: 1 }]} />)
    expect(container.firstChild).toBeTruthy()
  })
})
