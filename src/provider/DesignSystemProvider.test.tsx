import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DesignSystemProvider } from './DesignSystemProvider'
import { AppLink } from '../components/atoms/AppLink'
import { useNow } from '../hooks/useNow'
import { lightTheme } from '../theme'

const Clock = () => <span data-testid="t">{useNow().toISOString()}</span>

describe('DesignSystemProvider', () => {
  it('defaults to a plain anchor and the real clock', () => {
    render(
      <>
        <AppLink to="/a">go</AppLink>
        <Clock />
      </>,
    )
    expect(screen.getByText('go').getAttribute('href')).toBe('/a')
    expect(new Date(screen.getByTestId('t').textContent!).getFullYear()).toBeGreaterThan(2024)
  })

  it('uses the given link and clock', () => {
    const fixed = new Date('2026-01-02T03:04:05.000Z')
    render(
      <DesignSystemProvider
        linkComponent={({ to, ...p }) => <a data-router href={`#${to}`} {...p} />}
        now={() => fixed}
        theme={lightTheme}
      >
        <AppLink to="/b">b</AppLink>
        <Clock />
      </DesignSystemProvider>,
    )
    expect(screen.getByText('b').getAttribute('href')).toBe('#/b')
    expect(screen.getByTestId('t').textContent).toBe(fixed.toISOString())
  })

  it('inherits from a parent provider', () => {
    const fixed = new Date('2026-01-02T00:00:00.000Z')
    render(
      <DesignSystemProvider now={() => fixed}>
        <DesignSystemProvider>
          <Clock />
        </DesignSystemProvider>
      </DesignSystemProvider>,
    )
    expect(screen.getByTestId('t').textContent).toBe(fixed.toISOString())
  })
})
