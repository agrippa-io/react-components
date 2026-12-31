import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { TopBar } from './TopBar'

describe('TopBar', () => {
  it('shows the title, leading and actions slots', () => {
    render(
      <TopBar
        title="Portal"
        leading={<i>menu</i>}
        actions={<b>act</b>}
        className="x"
        sx={{ m: 0 }}
      />,
    )
    expect(screen.getByText('Portal')).toBeTruthy()
    expect(screen.getByText('menu')).toBeTruthy()
    expect(screen.getByText('act')).toBeTruthy()
    expect(document.querySelector('[data-ui="top-bar"]')).toBeTruthy()
    expect(screen.queryByLabelText('Theme mode')).toBeNull()
    expect(screen.queryByLabelText('account menu')).toBeNull()
  })

  it('prefers the logo to the title and takes array sx', () => {
    render(
      <TopBar title="Portal" logo={<img alt="logo" />} ui="nav" sx={[{ m: 0 }]} position="fixed" />,
    )
    expect(screen.getByAltText('logo')).toBeTruthy()
    expect(screen.queryByText('Portal')).toBeNull()
    expect(document.querySelector('[data-ui="nav"]')).toBeTruthy()
  })

  it('renders neither brand when none is given', () => {
    render(<TopBar />)
    expect(screen.getByRole('banner')).toBeTruthy()
  })

  it('wires the mode toggle and the user menu', () => {
    const onModeChange = vi.fn()
    const onSelect = vi.fn()
    render(
      <TopBar
        mode="light"
        onModeChange={onModeChange}
        user={{ displayName: 'Ada' }}
        userMenuItems={[{ key: 'out', label: 'Sign out', onSelect }]}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Dark' }))
    expect(onModeChange).toHaveBeenCalledWith('dark')
    fireEvent.click(screen.getByLabelText('account menu'))
    fireEvent.click(screen.getByText('Sign out'))
    expect(onSelect).toHaveBeenCalled()
  })

  it('defaults the mode to system', () => {
    render(<TopBar onModeChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'System' }).getAttribute('aria-pressed')).toBe('true')
  })
})
