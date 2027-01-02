import React from 'react'
import { render as rtlRender, screen } from '@testing-library/react'
import { ThemeProvider } from '@mui/material/styles'

import { getDesignTheme, themeIds } from '../../../theme'

import { PlanCard } from './PlanCard'

const base = { name: 'Business', priceCents: 9900, currency: 'USD', locale: 'en-US' }

const theme = getDesignTheme(themeIds()[0])
const render = (ui: React.ReactElement) => {
  const r = rtlRender(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)
  return {
    ...r,
    rerender: (next: React.ReactElement) =>
      r.rerender(<ThemeProvider theme={theme}>{next}</ThemeProvider>),
  }
}

describe('PlanCard', () => {
  it('shows the plan, its price, features and action', () => {
    const { container } = render(
      <PlanCard
        {...base}
        description="For teams"
        period="/ month"
        features={['25 repositories included']}
        action={<button>Choose</button>}
        highlighted
      />,
    )
    expect(container.querySelector('[data-ui="plan-card"]')?.getAttribute('data-status')).toBe(
      'standard',
    )
    expect(screen.getByText('Business')).toBeTruthy()
    expect(screen.getByText('For teams')).toBeTruthy()
    expect(screen.getByText('$99.00')).toBeTruthy()
    expect(screen.getByText('/ month')).toBeTruthy()
    expect(screen.getByText('25 repositories included')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Choose' })).toBeTruthy()
  })

  it('shows a deal: the badge, both prices and its detail', () => {
    const { container } = render(
      <PlanCard
        {...base}
        deal={{ label: '20% off', priceCents: 7920, detail: 'for 3 invoices' }}
      />,
    )
    expect(container.querySelector('[data-ui="plan-card"]')?.getAttribute('data-status')).toBe(
      'deal',
    )
    expect(screen.getByText('20% off')).toBeTruthy()
    expect(screen.getByText('$99.00')).toBeTruthy()
    expect(screen.getByText('$79.20')).toBeTruthy()
    expect(screen.getByText('for 3 invoices')).toBeTruthy()
  })

  it('leaves out what it was not given', () => {
    const { container } = render(
      <PlanCard {...base} features={[]} deal={{ label: '10% off', priceCents: 8910 }} />,
    )
    expect(container.querySelector('ul')).toBeNull()
    expect(container.querySelector('[data-ui="plan-card-deal-detail"]')).toBeNull()
  })

  it('takes sx as an object or an array', () => {
    const { container } = render(
      <>
        <PlanCard {...base} sx={{ m: 1 }} />
        <PlanCard {...base} sx={[{ m: 1 }]} />
      </>,
    )
    expect(container.querySelectorAll('[data-ui="plan-card"]')).toHaveLength(2)
  })
})
