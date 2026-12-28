import { describe, expect, it } from 'vitest'
import { isExpirationDateCurrent } from '../utils'
import { validateIsExpirationDate, validateIsExpirationDateCurrent } from './index'

describe('creditCard validators', () => {
  it('validateIsExpirationDate accepts a date and rejects the rest', () => {
    expect(validateIsExpirationDate('12/30')).toBe(true)
    expect(validateIsExpirationDate('13/30')).toBe('Invalid Expiration Date')
  })

  it('validateIsExpirationDateCurrent accepts a future date and rejects a past one', () => {
    expect(validateIsExpirationDateCurrent('01/99')).toBe(true)
    expect(validateIsExpirationDateCurrent('01/20')).toBe('Expired')
  })

  it('treats a missing value as not expired', () => {
    expect(isExpirationDateCurrent({ value: undefined as unknown as string })).toBe(true)
  })
})
