import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LiteralsView, literalRows, literalsTab } from './literals'

const literals = {
  'src/a/A.tsx': { colors: 1, fontSizes: 0, radii: 0 },
  'src/b/B.tsx': { colors: 2, fontSizes: 1, radii: 1 },
}

describe('literals', () => {
  it('sorts worst first and totals each kind', () => {
    const { rows, totals } = literalRows(literals)
    expect(rows.map((r) => r.file)).toEqual(['src/b/B.tsx', 'src/a/A.tsx'])
    expect(totals).toEqual({ colors: 3, fontSizes: 1, radii: 1, total: 5 })
  })

  it('lists the components with the count', () => {
    render(<LiteralsView data={{ usage: {}, dynamic: [], literals }} />)
    expect(screen.getByText('5 literals in 2 files')).toBeTruthy()
    expect(screen.getByText('B')).toBeTruthy()
  })

  it('shows no table when there are none, and the generated data by default', () => {
    const { unmount } = render(<LiteralsView data={{ usage: {}, dynamic: [], literals: {} }} />)
    expect(screen.getByText('0 literals in 0 files')).toBeTruthy()
    expect(screen.queryByRole('table')).toBeNull()
    unmount()
    render(literalsTab.render({} as never))
    expect(screen.getByTestId('literals')).toBeTruthy()
  })
})
