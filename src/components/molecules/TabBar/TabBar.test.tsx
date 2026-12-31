import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { TabBar } from './TabBar'

const tabs = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma', disabled: true, disabledReason: 'Needs a plan' },
]

describe('TabBar', () => {
  it('selects the value and reports a change', () => {
    const onChange = vi.fn()
    render(<TabBar tabs={tabs} value="a" onChange={onChange} ui="tb" />)
    expect(screen.getByRole('tab', { name: 'Alpha' }).getAttribute('aria-selected')).toBe('true')
    fireEvent.click(screen.getByRole('tab', { name: 'Beta' }))
    expect(onChange).toHaveBeenCalledWith('b')
    expect(document.querySelector('[data-ui="tb"]')).not.toBeNull()
  })

  it('disables a tab and carries its reason', () => {
    const onChange = vi.fn()
    render(<TabBar tabs={tabs} value="a" onChange={onChange} />)
    const t = screen.getByRole('tab', { name: 'Gamma' })
    expect((t as HTMLButtonElement).disabled).toBe(true)
    expect(t.getAttribute('aria-description')).toBe('Needs a plan')
    fireEvent.click(t)
    expect(onChange).not.toHaveBeenCalled()
  })
})
