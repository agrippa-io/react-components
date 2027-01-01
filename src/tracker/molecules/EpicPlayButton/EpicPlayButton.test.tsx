import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { EpicPlayButton } from './EpicPlayButton'

const button = () => screen.getByRole('button') as HTMLButtonElement

describe('EpicPlayButton', () => {
  it.each([
    ['start', 'Play the epic', false],
    ['resume', 'Play the epic', false],
    ['stop', 'Stop the epic', false],
    ['waiting', 'Play the epic', true],
    [null, 'Play the epic', true],
  ] as const)('%s: %s (disabled %s)', (action, name, disabled) => {
    const onClick = vi.fn()
    render(<EpicPlayButton action={action} onClick={onClick} className="x" />)
    expect(button().getAttribute('aria-label')).toBe(name)
    expect(button().disabled).toBe(disabled)
    fireEvent.click(button())
    expect(onClick).toHaveBeenCalledTimes(disabled ? 0 : 1)
  })

  it('shows the error, pending and the denied reason', () => {
    const { rerender } = render(
      <EpicPlayButton action="start" onClick={vi.fn()} error="No runner" pending />,
    )
    expect(screen.getByRole('alert').textContent).toBe('No runner')
    expect(button().disabled).toBe(true)
    expect(screen.getByRole('progressbar')).toBeTruthy()
    rerender(<EpicPlayButton action="start" onClick={vi.fn()} deniedReason="Not allowed" />)
    expect(button().disabled).toBe(true)
    expect(screen.getByLabelText('Not allowed')).toBeTruthy()
  })
})
