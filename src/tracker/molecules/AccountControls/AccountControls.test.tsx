import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { AccountControls } from './AccountControls'

const orgs = [
  { id: 'a', name: 'Alpha' },
  { id: 'b', name: 'Beta' },
]

describe('AccountControls', () => {
  it('switches org and signs out', () => {
    const onOrgChange = vi.fn()
    const onSignOut = vi.fn()
    render(
      <AccountControls
        orgs={orgs}
        activeOrg="a"
        onOrgChange={onOrgChange}
        onSignOut={onSignOut}
        className="x"
      />,
    )
    fireEvent.mouseDown(screen.getByRole('combobox'))
    fireEvent.click(within(screen.getByRole('listbox')).getByText('Beta'))
    expect(onOrgChange).toHaveBeenCalledWith('b')
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(onSignOut).toHaveBeenCalled()
  })

  it('lists an active org it has no name for, by id, and disables a single choice', () => {
    render(
      <AccountControls
        orgs={[]}
        activeOrg="zed"
        onOrgChange={vi.fn()}
        onSignOut={vi.fn()}
        signingOut
      />,
    )
    expect(screen.getByRole('combobox').getAttribute('aria-disabled')).toBe('true')
    expect(screen.getByText('zed')).toBeTruthy()
    expect(
      (screen.getByRole('button', { name: 'Signing out…' }) as HTMLButtonElement).disabled,
    ).toBe(true)
  })

  it('asks to choose when no org is active, and hides the switcher with none', () => {
    const { rerender } = render(
      <AccountControls orgs={orgs} activeOrg={null} onOrgChange={vi.fn()} onSignOut={vi.fn()} />,
    )
    fireEvent.mouseDown(screen.getByRole('combobox'))
    expect(screen.getByText('Choose an organization')).toBeTruthy()
    rerender(
      <AccountControls orgs={[]} activeOrg={null} onOrgChange={vi.fn()} onSignOut={vi.fn()} />,
    )
    expect(screen.queryByRole('combobox')).toBeNull()
  })
})
