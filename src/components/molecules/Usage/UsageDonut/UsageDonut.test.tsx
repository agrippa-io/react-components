import React from 'react'
import { render, screen } from '@testing-library/react'

import { UsageDonut, usageDonutLevel } from './UsageDonut'

describe('usageDonutLevel', () => {
  it.each([
    [0, 'low'],
    [49.9, 'low'],
    [50, 'moderate'],
    [79.9, 'moderate'],
    [80, 'high'],
    [100, 'high'],
    [100.1, 'over'],
  ] as const)('%s%% is %s', (percent, level) => {
    expect(usageDonutLevel(percent)).toBe(level)
  })
})

describe('UsageDonut', () => {
  it('has an accessible label and a centre label', () => {
    render(<UsageDonut percent={42.4} label="Usage this month" />)
    expect(screen.getByRole('img', { name: 'Usage this month: 42% used' })).toHaveAttribute(
      'data-level',
      'low',
    )
    expect(screen.getByText('42%')).toBeInTheDocument()
  })

  it('draws the arc to the share and caps it at a full ring', () => {
    const { rerender } = render(<UsageDonut percent={50} size={40} thickness={4} />)
    const circumference = 2 * Math.PI * 18
    const dash = () =>
      Number(screen.getByTestId('usage-donut-arc').getAttribute('stroke-dasharray')!.split(' ')[0])
    expect(dash()).toBeCloseTo(circumference / 2)
    rerender(<UsageDonut percent={130} size={40} thickness={4} />)
    expect(dash()).toBeCloseTo(circumference)
    expect(screen.getByRole('img')).toHaveAttribute('data-level', 'over')
    expect(screen.getByText('130%')).toBeInTheDocument()
  })

  it('takes a custom or no centre label, and clamps bad input', () => {
    const { rerender } = render(<UsageDonut percent={85} centerLabel="$8" />)
    expect(screen.getByText('$8')).toBeInTheDocument()
    expect(screen.getByRole('img')).toHaveAttribute('data-level', 'high')
    rerender(<UsageDonut percent={-5} centerLabel={null} />)
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
    expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Usage: 0% used')
    rerender(<UsageDonut percent={NaN} />)
    expect(screen.getByText('0%')).toBeInTheDocument()
  })

  it('moderate sits between 50 and 80', () => {
    render(<UsageDonut percent={65} />)
    expect(screen.getByRole('img')).toHaveAttribute('data-level', 'moderate')
  })

  it('takes a style array in sx', () => {
    render(<UsageDonut percent={10} label="Usage" sx={[{ margin: 1 }]} />)

    expect(screen.getByRole('img', { name: 'Usage: 10% used' })).toBeInTheDocument()
  })
})
