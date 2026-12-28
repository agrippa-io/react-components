import { describe, expect, it } from 'vitest'
import { validateFloat, validateInteger, validateNumber } from './index'

describe('number validators', () => {
  it.each([
    ['validateInteger', validateInteger, '12', '1.5', 'Must be an integer'],
    ['validateFloat', validateFloat, '1.5', 'abc', 'Must be an float'],
    ['validateNumber', validateNumber, '12', 'abc', 'Must be an number'],
  ])(
    '%s accepts a match and an empty value, and rejects the rest',
    (_n, factory, ok, bad, message) => {
      const validate = factory({})

      expect(validate(ok)).toBe(true)
      expect(validate('')).toBe(true)
      expect(validate(bad)).toBe(message)
    },
  )

  it('uses a custom message', () => {
    expect(validateInteger({ message: 'nope' })('x')).toBe('nope')
    expect(validateFloat({ message: 'nope' })('x')).toBe('nope')
    expect(validateNumber({ message: 'nope' })('x')).toBe('nope')
  })
})
