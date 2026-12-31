import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ThemeModeToggle } from './ThemeModeToggle'

describe('ThemeModeToggle', () => {
  it('marks the mode it is given and reports a change without keeping state', () => {
    const onChange = vi.fn()
    render(<ThemeModeToggle mode="dark" onChange={onChange} ui="mode" />)
    expect(screen.getByRole('button', { name: 'Dark' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'Light' }))
    expect(onChange).toHaveBeenCalledWith('light')
    expect(screen.getByRole('button', { name: 'Dark' }).getAttribute('aria-pressed')).toBe('true')
    expect(document.querySelector('[data-ui="mode"]')).not.toBeNull()
  })

  it('does not report a click on the active mode, and offers only the given modes', () => {
    const onChange = vi.fn()
    render(<ThemeModeToggle mode="light" onChange={onChange} modes={['light', 'dark']} />)
    fireEvent.click(screen.getByRole('button', { name: 'Light' }))
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'System' })).toBeNull()
  })
})
