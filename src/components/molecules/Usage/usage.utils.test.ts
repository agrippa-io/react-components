import {
  formatPercent,
  formatQuantity,
  toQuantity,
  usageRatio,
  usageStatus,
  withUnit,
} from './usage.utils'

describe('usage.utils', () => {
  it('reads quantities from numbers and decimal strings', () => {
    expect(toQuantity('8600000')).toBe(8_600_000)
    expect(toQuantity(12)).toBe(12)
    expect(toQuantity('1.5')).toBe(1.5)
    expect(toQuantity('nope')).toBe(0)
    expect(toQuantity('')).toBe(0)
    expect(toQuantity(null)).toBe(0)
    expect(toQuantity(undefined)).toBe(0)
  })

  it('answers the share of a limit, or null without one', () => {
    expect(usageRatio('860', '1000')).toBe(0.86)
    expect(usageRatio(5, 0)).toBeNull()
    expect(usageRatio(5, null)).toBeNull()
    expect(usageRatio(5, undefined)).toBeNull()
  })

  it('derives the status the service reports', () => {
    expect(usageStatus(420, 1000)).toBe('ok')
    expect(usageStatus(800, 1000)).toBe('warning')
    expect(usageStatus('1000', '1000')).toBe('exceeded')
    expect(usageStatus(1070, 1000)).toBe('exceeded')
    expect(usageStatus(500, 1000, 0.5)).toBe('warning')
    expect(usageStatus(10, null)).toBe('unlimited')
    expect(usageStatus(0, 0)).toBe('ok')
    expect(usageStatus(1, 0)).toBe('exceeded')
  })

  it('formats quantities, percentages and units', () => {
    expect(formatQuantity('8600000')).toBe('8.6M')
    expect(formatQuantity(1234)).toBe('1.2K')
    expect(formatQuantity(999)).toBe('999')
    expect(formatQuantity(8_600_000, { compact: false })).toBe('8,600,000')
    expect(formatPercent(0.8666)).toBe('86.6%')
    expect(formatPercent(1.075)).toBe('107.5%')
    expect(formatPercent(null)).toBe('')
    expect(withUnit('1', 1, 'request')).toBe('1 request')
    expect(withUnit('2', 2, 'request')).toBe('2 requests')
    expect(withUnit('2', 2, 'minutes')).toBe('2 minutes')
    expect(withUnit('2', 2)).toBe('2')
  })
})
