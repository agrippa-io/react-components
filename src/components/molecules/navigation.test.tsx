import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { NavLink, NavSection, UserMenu } from './index'

describe('NavLink', () => {
  it('renders an anchor, marks the active page and fires onClick', () => {
    const onClick = vi.fn()
    render(
      <NavLink label="Home" href="/home" active onClick={onClick} icon={<i data-testid="i" />} />,
    )
    const a = screen.getByText('Home').closest('a')
    expect(a?.getAttribute('href')).toBe('/home')
    expect(a?.getAttribute('aria-current')).toBe('page')
    expect(screen.getByTestId('i')).toBeTruthy()
    fireEvent.click(a as Element)
    expect(onClick).toHaveBeenCalled()
  })

  it('passes href as `to` to a router component', () => {
    const Link = ({ to, children, ...rest }: { to: string; children?: React.ReactNode }) => (
      <a data-to={to} {...rest}>
        {children}
      </a>
    )
    const { container } = render(<NavLink label="Go" href="/x" component={Link} />)
    expect(container.querySelector('a')?.getAttribute('data-to')).toBe('/x')
  })

  it('carries its ui id', () => {
    const { container } = render(<NavLink label="x" ui="home-link" />)
    expect(container.querySelector('[data-ui="home-link"]')).toBeTruthy()
  })
})

describe('NavSection', () => {
  it('toggles open and closed when uncontrolled', () => {
    render(
      <NavSection title="Platform">
        <NavLink label="Services" />
      </NavSection>,
    )
    expect(screen.queryByText('Services')).toBeNull()
    fireEvent.click(screen.getByText('Platform'))
    expect(screen.getByText('Services')).toBeTruthy()
  })

  it('is controlled with open and reports changes', () => {
    const onOpenChange = vi.fn()
    render(
      <NavSection title="T" open={false} onOpenChange={onOpenChange}>
        <NavLink label="Child" />
      </NavSection>,
    )
    fireEvent.click(screen.getByText('T'))
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(screen.queryByText('Child')).toBeNull()
  })
})

describe('UserMenu', () => {
  it('opens, selects an item and closes', () => {
    const onSelect = vi.fn()
    render(
      <UserMenu
        user={{ displayName: 'Ada Lovelace' }}
        items={[
          { key: 'a', label: 'Account', onSelect },
          { key: 'o', label: 'Sign out', onSelect: () => undefined, dividerBefore: true },
        ]}
      />,
    )
    expect(screen.getByText('AL')).toBeTruthy()
    fireEvent.click(screen.getByLabelText('account menu'))
    fireEvent.click(screen.getByText('Account'))
    expect(onSelect).toHaveBeenCalled()
  })
})

describe('optional parts', () => {
  it('NavLink takes an sx array, nesting and no icon', () => {
    const { container } = render(<NavLink label="N" nested sx={[{ mt: 1 }]} />)
    expect(container.querySelector('[data-ui="nav-link"]')).toBeTruthy()
  })

  it('NavSection shows its icon', () => {
    render(
      <NavSection title="T" icon={<i data-testid="si" />}>
        <NavLink label="c" />
      </NavSection>,
    )
    expect(screen.getByTestId('si')).toBeTruthy()
  })

  it('UserMenu items show their icon', () => {
    render(
      <UserMenu
        items={[
          { key: 'a', label: 'Account', icon: <i data-testid="mi" />, onSelect: () => undefined },
        ]}
      />,
    )
    fireEvent.click(screen.getByLabelText('account menu'))
    expect(screen.getByTestId('mi')).toBeTruthy()
  })
})
