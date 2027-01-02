import React from 'react'
import { fireEvent, render as rtlRender, screen } from '@testing-library/react'
import { ThemeProvider } from '@mui/material/styles'

import { getDesignTheme, themeIds } from '../../../theme'

import { PriceTable, parseAmount, type PriceTableRow } from './PriceTable'

const rows: PriceTableRow[] = [
  { id: 'team', label: 'Team', currentCents: 2900, draftCents: 2900, detail: 'Per month' },
  { id: 'biz', label: 'Business', currentCents: 9900, draftCents: 11900, error: 'Too high' },
  { id: 'slot', label: 'Slot', currentCents: null, draftCents: 3000 },
]

const theme = getDesignTheme(themeIds()[0])
const render = (ui: React.ReactElement) => {
  const r = rtlRender(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)
  return {
    ...r,
    rerender: (next: React.ReactElement) =>
      r.rerender(<ThemeProvider theme={theme}>{next}</ThemeProvider>),
  }
}

describe('parseAmount', () => {
  it('reads cents', () => {
    expect(parseAmount('19.99')).toBe(1999)
    expect(parseAmount(' 20 ')).toBe(2000)
    expect(parseAmount('0.5')).toBe(50)
  })
  it('rejects anything else', () => {
    for (const bad of ['', 'abc', '1.234', '-1', '1,5', '.5']) expect(parseAmount(bad)).toBeNull()
  })
})

describe('PriceTable', () => {
  it('marks changed rows only', () => {
    const { container } = render(<PriceTable rows={rows} currency="USD" locale="en-US" />)
    const status = [...container.querySelectorAll('[data-ui="price-table-row"]')].map((r) =>
      r.getAttribute('data-status'),
    )
    expect(status).toEqual(['unchanged', 'changed', 'changed'])
    expect(screen.getAllByText('Changed')).toHaveLength(2)
    expect(screen.getByText('Per month')).toBeTruthy()
    expect(screen.getByText('Too high')).toBeTruthy()
    expect(screen.getByText('—')).toBeTruthy()
  })

  it('reports a valid amount in cents and nothing for an invalid one', () => {
    const onChange = vi.fn()
    render(<PriceTable rows={rows} currency="USD" locale="en-US" onChange={onChange} />)
    const input = screen.getByLabelText('Team')
    fireEvent.change(input, { target: { value: '31.5' } })
    expect(onChange).toHaveBeenCalledWith('team', 3150)
    fireEvent.change(input, { target: { value: '31.' } })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Enter an amount such as 19.99')).toBeTruthy()
  })

  it('follows the draft from outside but keeps text that still means the same amount', () => {
    const { rerender } = render(<PriceTable rows={rows} currency="USD" locale="en-US" />)
    const input = screen.getByLabelText('Team') as HTMLInputElement
    fireEvent.change(input, { target: { value: '29.0' } })
    rerender(<PriceTable rows={rows} currency="USD" locale="en-US" />)
    expect(input.value).toBe('29.0')
    rerender(
      <PriceTable
        rows={rows.map((r) => (r.id === 'team' ? { ...r, draftCents: 3300 } : r))}
        currency="USD"
        locale="en-US"
      />,
    )
    expect(input.value).toBe('33.00')
  })

  it('works without onChange, disabled, with custom labels', () => {
    render(
      <PriceTable
        rows={rows}
        currency="USD"
        locale="en-US"
        disabled
        labels={{ changed: 'Edited', draft: 'Next' }}
      />,
    )
    expect((screen.getByLabelText('Team') as HTMLInputElement).disabled).toBe(true)
    expect(screen.getAllByText('Edited')).toHaveLength(2)
    expect(screen.getByText('Next')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Team'), { target: { value: '5' } })
  })

  it('renders text, not fields, when read only', () => {
    render(<PriceTable rows={rows} currency="USD" locale="en-US" readOnly />)
    expect(screen.queryByLabelText('Team')).toBeNull()
    expect(screen.getByText('$119.00')).toBeTruthy()
  })
})
