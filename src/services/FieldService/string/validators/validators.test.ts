import { describe, expect, it } from 'vitest'
import { validateMaxChar, validateMinChar, validateRangeChar } from './index'

describe('string validators', () => {
  it('validateMaxChar', () => {
    const validate = validateMaxChar({ max: 3 })

    expect(validate('')).toBe(true)
    expect(validate('abc')).toBe(true)
    expect(validate('abcd')).toBe('Must not exceed 3 characters')
    expect(validateMaxChar({ max: 3, message: 'long' })('abcd')).toBe('long')
  })

  it('validateMinChar', () => {
    const validate = validateMinChar({ min: 2 })

    expect(validate('')).toBe(true)
    expect(validate('ab')).toBe(true)
    expect(validate('a')).not.toBe(true)
    expect(validateMinChar({ min: 2, message: 'short' })('a')).toBe('short')
  })

  it('validateRangeChar', () => {
    const validate = validateRangeChar({ min: 2, max: 3 })

    expect(validate('')).toBe(true)
    expect(validate('abc')).toBe(true)
    expect(validate('a')).toBe('Must have between 2 and 3 characters')
    expect(validate('abcd')).toBe('Must have between 2 and 3 characters')
    expect(validateRangeChar({ max: 3, message: 'range' })('abcd')).toBe('range')
  })
})
