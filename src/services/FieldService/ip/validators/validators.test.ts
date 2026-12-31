import { describe, expect, it } from 'vitest'
import {
  validate16BitAsnNumber,
  validateAsnNumber,
  validateBinaryString,
  validateIPv4CidrNotation,
  validateIPv4CidrRange,
  validateIPv4Mask,
  validateIPv4Number,
  validateIPv4Octet,
  validateIPv4RangeString,
  validateIPv4String,
  validateIPv6CidrNotation,
  validateIPv6CidrRange,
  validateIPv6Hexadecatet,
  validateIPv6Mask,
  validateIPv6Number,
  validateIPv6RangeString,
  validateIPv6String,
} from './index'

type Case = [string, (value: string) => unknown, string, string]

const cases: Case[] = [
  ['validate16BitAsnNumber', validate16BitAsnNumber, '65535', '65536'],
  ['validateAsnNumber', validateAsnNumber, '4294967295', '4294967296'],
  ['validateBinaryString', validateBinaryString, '1010', '1012'],
  ['validateIPv4CidrNotation', validateIPv4CidrNotation, '10.0.0.0/8', '10.0.0.0/33'],
  ['validateIPv4CidrRange', validateIPv4CidrRange, '10.0.0.0/8', '10.0.0.0/33'],
  ['validateIPv4Mask', validateIPv4Mask, '255.255.255.0', '255.0.255.0'],
  ['validateIPv4Number', validateIPv4Number, '3232235777', '4294967296'],
  ['validateIPv4Octet', validateIPv4Octet, '255', '256'],
  ['validateIPv4RangeString', validateIPv4RangeString, '10.0.0.1-10.0.0.9', '10.0.0.9-10.0.0.1'],
  ['validateIPv4String', validateIPv4String, '192.168.1.1', '192.168.1.256'],
  ['validateIPv6CidrNotation', validateIPv6CidrNotation, '2001:db8::/32', '2001:db8::/129'],
  ['validateIPv6CidrRange', validateIPv6CidrRange, '2001:db8::/32', '2001:db8::/129'],
  ['validateIPv6Hexadecatet', validateIPv6Hexadecatet, '65535', '65536'],
  ['validateIPv6Mask', validateIPv6Mask, 'ffff:ffff::', 'ffff:0:ffff::'],
  ['validateIPv6Number', validateIPv6Number, '1', '-1'],
  [
    'validateIPv6RangeString',
    validateIPv6RangeString,
    '2001:db8::1-2001:db8::9',
    '2001:db8::9-2001:db8::1',
  ],
  ['validateIPv6String', validateIPv6String, '2001:db8::1', '2001:db8::g'],
]

describe.each(cases)('%s', (_name, validate, valid, invalid) => {
  it('accepts an empty value', () => {
    expect(validate('')).toBe(true)
  })

  it('accepts a valid value', () => {
    expect(validate(valid)).toBe(true)
  })

  it('returns the first error message for an invalid value', () => {
    const result = validate(invalid)

    expect(typeof result).toBe('string')
    expect((result as string).length).toBeGreaterThan(0)
  })
})

describe('validateIPv4Octet', () => {
  it('says so when the value is not a number', () => {
    expect(validateIPv4Octet('abc')).toBe('Value is not a number')
  })
})
