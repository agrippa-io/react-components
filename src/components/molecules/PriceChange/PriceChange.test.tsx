import React from 'react'
import { render } from '@testing-library/react'

import { PriceChange, priceChangeDirection } from './PriceChange'

describe('priceChangeDirection', () => {
  it('names each case', () => {
    expect(priceChangeDirection(null, 100)).toBe('new')
    expect(priceChangeDirection(undefined, 100)).toBe('new')
    expect(priceChangeDirection(100, 200)).toBe('up')
    expect(priceChangeDirection(200, 100)).toBe('down')
    expect(priceChangeDirection(100, 100)).toBe('same')
  })
})

describe('PriceChange', () => {
  it('shows before and after for a change', () => {
    const { container } = render(
      <PriceChange
        beforeCents={2900}
        afterCents={3900}
        currency="USD"
        locale="en-US"
        period="/ month"
      />,
    )
    const root = container.querySelector('[data-ui="price-change"]')
    expect(root?.getAttribute('data-status')).toBe('up')
    expect(root?.textContent).toContain('$29.00')
    expect(root?.textContent).toContain('$39.00')
    expect(root?.textContent).toContain('/ month')
    expect(root?.textContent).toContain('was')
  })
  it('marks a decrease and takes a custom label', () => {
    const { container } = render(
      <PriceChange
        beforeCents={3900}
        afterCents={2900}
        currency="USD"
        locale="en-US"
        label="before"
      />,
    )
    const root = container.querySelector('[data-ui="price-change"]')
    expect(root?.getAttribute('data-status')).toBe('down')
    expect(root?.textContent).toContain('before')
  })
  it('shows an unchanged or new price once', () => {
    const { container } = render(
      <>
        <PriceChange beforeCents={2900} afterCents={2900} currency="USD" locale="en-US" />
        <PriceChange beforeCents={null} afterCents={1000} currency="USD" locale="en-US" />
      </>,
    )
    const roots = container.querySelectorAll('[data-ui="price-change"]')
    expect(roots[0].textContent).toBe('$29.00')
    expect(roots[0].getAttribute('data-status')).toBe('same')
    expect(roots[1].textContent).toBe('$10.00')
    expect(roots[1].getAttribute('data-status')).toBe('new')
  })

  it('takes sx as an object or an array', () => {
    const { container } = render(
      <>
        <PriceChange beforeCents={1} afterCents={2} currency="USD" sx={{ m: 1 }} />
        <PriceChange beforeCents={1} afterCents={2} currency="USD" sx={[{ m: 1 }]} />
      </>,
    )
    expect(container.querySelectorAll('[data-ui="price-change"]')).toHaveLength(2)
  })
})
