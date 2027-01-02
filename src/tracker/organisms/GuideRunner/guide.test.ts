import { describe, expect, it } from 'vitest'

import { buildGuideSection, buildHandBackField } from '../../fixtures'
import {
  currentSectionId,
  handBackErrors,
  handBackValueRefusal,
  handBackValues,
  isFinished,
  secretShape,
  sectionFields,
  splitSectionBody,
} from './guide'

// Built at run time so no token-shaped literal sits in the source.
const npmToken = ['npm', '_', 'A1b2'.repeat(6)].join('')
const field = (over: Parameters<typeof buildHandBackField>[0]) =>
  buildHandBackField({ name: 'f', label: 'F', ...over })

describe('sections', () => {
  it('finishes a section that is done or skipped', () => {
    expect(isFinished('done')).toBe(true)
    expect(isFinished('skipped')).toBe(true)
    expect(isFinished('todo')).toBe(false)
    expect(isFinished(undefined)).toBe(false)
  })

  it('opens the first section that is not finished, or none', () => {
    const done = { state: 'done' as const, by: { kind: 'person' as const, label: 'm' }, note: null }
    const sections = [buildGuideSection({ progress: done }, 1), buildGuideSection({}, 2)]
    expect(currentSectionId(sections)).toBe('section-2')
    expect(currentSectionId([sections[0]!])).toBeNull()
  })

  it('takes the fields a hand-back section names, else all', () => {
    const fields = [field({ name: 'a' }), field({ name: 'b' })]
    expect(
      sectionFields(buildGuideSection({ kind: 'handBack', fields: ['b'] }), fields).map(
        (f) => f.name,
      ),
    ).toEqual(['b'])
    expect(sectionFields(buildGuideSection({ kind: 'handBack' }), fields)).toHaveLength(2)
  })
})

describe('splitSectionBody', () => {
  it('moves Troubleshooting and Rotation parts out, up to the next heading', () => {
    const body = [
      'Intro',
      '## Steps',
      'Do it',
      '### Troubleshooting',
      'If x, y',
      '## After',
      'Done',
      '## Rotation: keys',
      'Every 90d',
    ].join('\n')
    const split = splitSectionBody(body)
    expect(split.main).toBe('Intro\n## Steps\nDo it\n## After\nDone')
    expect(split.collapsed).toEqual([
      { title: 'Troubleshooting', body: 'If x, y' },
      { title: 'Rotation: keys', body: 'Every 90d' },
    ])
  })

  it('has nothing for no body', () => {
    expect(splitSectionBody(undefined)).toEqual({ main: '', collapsed: [] })
  })
})

describe('secretShape', () => {
  it('names token shapes, and long runs only when asked', () => {
    expect(secretShape(npmToken)).toBe('an npm token')
    expect(secretShape('ghp_' + 'a'.repeat(20))).toBe('a GitHub token')
    expect(secretShape('-----BEGIN PRIVATE KEY-----')).toBe('a PEM block')
    const run = 'a1'.repeat(20)
    expect(secretShape(run)).toBeNull()
    expect(secretShape(run, { longRuns: true })).toMatch(/long base64/)
    expect(secretShape('x'.repeat(40), { longRuns: true })).toBeNull()
    expect(secretShape(`sha256:${'a1'.repeat(32)}`, { longRuns: true })).toBeNull()
  })
})

describe('handBackValueRefusal', () => {
  it('refuses empty and over-long values', () => {
    expect(handBackValueRefusal(field({ kind: 'name' }), ' ')).toBe('f is empty')
    expect(handBackValueRefusal(field({ kind: 'name' }), 'x'.repeat(201))).toMatch(
      /longer than 200/,
    )
  })

  it('takes only a listed choice', () => {
    const choice = field({ kind: 'choice', options: [{ value: 'a', label: 'A' }] })
    expect(handBackValueRefusal(choice, 'a')).toBeNull()
    expect(handBackValueRefusal(choice, 'b')).toBe('f must be one of a')
    expect(handBackValueRefusal(field({ kind: 'choice' }), 'b')).toBe('f must be one of ')
  })

  it('checks a fingerprint', () => {
    const fp = field({ kind: 'fingerprint' })
    expect(handBackValueRefusal(fp, 'SHA256:' + 'abcd'.repeat(10))).toBeNull()
    expect(handBackValueRefusal(fp, 'nope')).toMatch(/not a fingerprint/)
  })

  it('checks a url: shape, protocol, credentials and secrets', () => {
    const url = field({ kind: 'url' })
    expect(handBackValueRefusal(url, 'https://example.com/a')).toBeNull()
    expect(handBackValueRefusal(url, 'not a url')).toBe('f is not a URL')
    expect(handBackValueRefusal(url, 'ftp://example.com')).toBe('f must be an http(s) URL')
    expect(handBackValueRefusal(url, 'https://u:p@example.com')).toMatch(/credentials/)
    expect(handBackValueRefusal(url, `https://example.com/?t=${npmToken}`)).toMatch(/npm token/)
    expect(handBackValueRefusal(url, `https://example.com/?k=${'a1'.repeat(20)}`)).toMatch(
      /long base64/,
    )
  })

  it('refuses a secret in a text value', () => {
    expect(handBackValueRefusal(field({ kind: 'text' }), npmToken)).toMatch(/never a secret/)
    expect(handBackValueRefusal(field({ kind: 'id' }), 'abc-123')).toBeNull()
  })
})

describe('handBackErrors and handBackValues', () => {
  const fields = [
    field({ name: 'a', label: 'A', required: true }),
    field({ name: 'b', label: 'B', required: false, kind: 'name' }),
  ]

  it('requires the required, and refuses what is refused', () => {
    expect(handBackErrors(fields, {})).toEqual({ a: 'A is required' })
    expect(handBackErrors(fields, { a: 'ok', b: npmToken })).toEqual({
      b: expect.stringMatching(/never a secret/),
    })
    expect(handBackErrors(fields, { a: 'ok' })).toEqual({})
  })

  it('trims the values and leaves out the empty ones', () => {
    expect(handBackValues(fields, { a: '  x ', b: ' ' })).toEqual({ a: 'x' })
  })
})
