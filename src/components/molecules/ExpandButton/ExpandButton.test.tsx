import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ExpandButton } from './ExpandButton'

describe('ExpandButton', () => {
  it('names and reflects its state and calls onToggle', () => {
    const onToggle = vi.fn()
    const { rerender } = render(<ExpandButton expanded={false} onToggle={onToggle} controls="r" />)
    const b = screen.getByRole('button', { name: 'Expand' })
    expect(b.getAttribute('aria-expanded')).toBe('false')
    expect(b.getAttribute('aria-controls')).toBe('r')
    fireEvent.click(b)
    expect(onToggle).toHaveBeenCalledTimes(1)
    rerender(<ExpandButton expanded onToggle={onToggle} label="Details" ui="x" />)
    expect(screen.getByRole('button', { name: 'Details' }).getAttribute('aria-expanded')).toBe(
      'true',
    )
    expect(document.querySelector('[data-ui="x"]')).not.toBeNull()
  })

  it('names itself Collapse when expanded', () => {
    render(<ExpandButton expanded onToggle={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Collapse' })).toBeTruthy()
  })
})
