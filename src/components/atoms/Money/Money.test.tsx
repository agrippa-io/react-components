import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Money } from './Money'
import { formatMoney } from './formatMoney'

describe('formatMoney', () => {
  it('uses the currency fraction digits', () => {
    expect(formatMoney(123456, 'usd', { locale: 'en-US' })).toBe('$1,234.56')
    expect(formatMoney(1000, 'JPY', { locale: 'en-US' })).toBe('¥1,000')
    expect(formatMoney(5, 'USD', { locale: 'en-US', signDisplay: 'always' })).toBe('+$0.05')
  })
  it('works with no options', () => {
    expect(formatMoney(100, 'USD')).toContain('1')
  })
  it('rejects non-integers', () => {
    expect(() => formatMoney(1.5, 'USD')).toThrow(TypeError)
  })
  it('falls back for an unknown currency', () => {
    expect(formatMoney(250, 'ZZ')).toBe('250 ZZ')
  })
})

describe('Money', () => {
  it('renders the amount', () => {
    render(<Money cents={1999} currency="USD" locale="en-US" />)
    expect(screen.getByText('$19.99')).toBeInTheDocument()
  })
  it('renders the placeholder for null and undefined', () => {
    render(
      <>
        <Money cents={null} currency="USD" data-testid="a" />
        <Money cents={undefined} currency="USD" placeholder="n/a" data-testid="b" />
      </>,
    )
    expect(screen.getByTestId('a')).toHaveTextContent('—')
    expect(screen.getByTestId('b')).toHaveTextContent('n/a')
  })
})
