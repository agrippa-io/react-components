import React from 'react'
import { render as rtlRender, screen } from '@testing-library/react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { describe, expect, it } from 'vitest'

import { SideNav, type SideNavSection } from './SideNav'

const makeTheme = (layout?: object) => {
  const t = createTheme()
  const tokens = { status: { neutral: { main: '#555', background: '#eee' } }, layout }
  Object.assign(t, { tokens, report: tokens })
  return t
}
const render = (ui: React.ReactElement, layout?: object) =>
  rtlRender(<ThemeProvider theme={makeTheme(layout)}>{ui}</ThemeProvider>)

const sections: SideNavSection[] = [
  {
    key: 'main',
    links: [
      { key: 'home', label: 'Home', href: '/' },
      { key: 'gone', label: 'Gone', hidden: true },
    ],
  },
  {
    key: 'admin',
    title: 'Admin',
    defaultOpen: true,
    links: [
      { key: 'users', label: 'Users', badge: 3 },
      { key: 'billing', label: 'Billing', disabled: true },
    ],
  },
  { key: 'empty', title: 'Empty', links: [{ key: 'x', label: 'X', hidden: true }] },
  { key: 'hid', title: 'Hid', hidden: true, links: [{ key: 'y', label: 'Y' }] },
]

describe('SideNav', () => {
  it('renders sections, badges, and leaves out hidden entries', () => {
    render(<SideNav sections={sections} activeKey="home" />)
    expect(screen.getByText('Home')).toBeTruthy()
    expect(screen.getByText('Users')).toBeTruthy()
    expect(screen.getByText('3')).toBeTruthy()
    expect(screen.queryByText('Gone')).toBeNull()
    expect(screen.queryByText('Empty')).toBeNull()
    expect(screen.queryByText('Hid')).toBeNull()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
  })

  it('disables an entry', () => {
    render(<SideNav sections={sections} />)
    expect(screen.getByText('Billing').closest('[aria-disabled="true"]')).toBeTruthy()
  })

  it('takes its width from props, else 232', () => {
    const { rerender } = render(<SideNav sections={[]} />)
    expect(screen.getByRole('navigation')).toHaveStyle({ width: '232px' })
    rerender(
      <ThemeProvider theme={makeTheme()}>
        <SideNav sections={[]} width={280} />
      </ThemeProvider>,
    )
    expect(screen.getByRole('navigation')).toHaveStyle({ width: '280px' })
  })

  it('takes its width from the theme layout token', () => {
    render(<SideNav sections={[]} />, { sideNavWidth: 280 })
    expect(screen.getByRole('navigation')).toHaveStyle({ width: '280px' })
  })

  it('opens the section holding the active link', () => {
    render(
      <SideNav
        sections={[{ key: 's', title: 'S', links: [{ key: 'a', label: 'A' }] }]}
        activeKey="a"
      />,
    )
    expect(screen.getByText('A')).toBeTruthy()
  })

  it('keeps a section closed when defaultOpen is false, even with the active link inside', () => {
    render(
      <SideNav
        sections={[{ key: 's', title: 'S', defaultOpen: false, links: [{ key: 'a', label: 'A' }] }]}
        activeKey="a"
      />,
    )
    expect(screen.queryByText('A')).toBeNull()
  })

  it('accepts sx', () => {
    render(<SideNav sections={[]} sx={{ opacity: 0.5 }} />)
    expect(screen.getByRole('navigation')).toHaveStyle({ opacity: '0.5' })
  })

  it('accepts an sx array', () => {
    render(<SideNav sections={[]} sx={[{ opacity: 0.4 }]} />)
    expect(screen.getByRole('navigation')).toHaveStyle({ opacity: '0.4' })
  })
})
