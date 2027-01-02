import { formatMinutes, since } from './format'

describe('formatMinutes', () => {
  it('reads minutes as days, hours and minutes; days drop the minutes', () => {
    expect(formatMinutes(0)).toBe('0m')
    expect(formatMinutes(-5)).toBe('0m')
    expect(formatMinutes(45)).toBe('45m')
    expect(formatMinutes(120)).toBe('2h')
    expect(formatMinutes(83)).toBe('1h 23m')
    expect(formatMinutes(1440)).toBe('1d')
    expect(formatMinutes(2963)).toBe('2d 1h')
  })
})

describe('since', () => {
  const now = Date.parse('2026-01-15T12:00:00Z')
  it('reads an age in minutes, hours or days', () => {
    expect(since('2026-01-15T11:55:00Z', now)).toBe('5m ago')
    expect(since('2026-01-15T09:00:00Z', now)).toBe('3h ago')
    expect(since('2026-01-12T12:00:00Z', now)).toBe('3d ago')
  })
  it('never reads a future time as negative', () => {
    expect(since('2026-01-15T12:30:00Z', now)).toBe('0m ago')
  })
})
