import { FIXTURE_NOW, defineFixture, fixtureId, fixtureNow, minutesAgo } from './fixtures'

describe('fixtures', () => {
  it('has a fixed now that is a fresh copy each call', () => {
    expect(fixtureNow().toISOString()).toBe('2026-01-15T12:00:00.000Z')
    expect(fixtureNow()).not.toBe(FIXTURE_NOW)
  })

  it('computes times relative to now', () => {
    expect(minutesAgo(30)).toBe('2026-01-15T11:30:00.000Z')
    expect(minutesAgo(-60)).toBe('2026-01-15T13:00:00.000Z')
  })

  it('pads ids', () => {
    expect(fixtureId('run', 3)).toBe('run-0003')
  })

  it('builds items, overrides fields, lists and resets', () => {
    const build = defineFixture((i) => ({ id: fixtureId('run', i), status: 'ok' }))
    expect(build()).toEqual({ id: 'run-0001', status: 'ok' })
    expect(build({ status: 'failed' }).id).toBe('run-0002')
    expect(build({}, 7).id).toBe('run-0007')
    expect(build.list(2, { status: 'x' })).toEqual([
      { id: 'run-0001', status: 'x' },
      { id: 'run-0002', status: 'x' },
    ])
    build.reset()
    expect(build().id).toBe('run-0001')
  })
})
