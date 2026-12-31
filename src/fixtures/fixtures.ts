// Fixture builders for stories and tests (design-system-1 2.4, D9).
// Dates and ids are fixed so a story renders the same every time (D10).

/** The instant every fixture and story treats as "now". */
export const FIXTURE_NOW = new Date('2026-01-15T12:00:00.000Z')

/** The clock a story passes to the DesignSystemProvider. */
export const fixtureNow = (): Date => new Date(FIXTURE_NOW.getTime())

/** An ISO time `minutes` before `FIXTURE_NOW` (negative: after it). */
export const minutesAgo = (minutes: number): string =>
  new Date(FIXTURE_NOW.getTime() - minutes * 60_000).toISOString()

/** A stable id: `fixtureId('run', 3)` is `run-0003`. */
export const fixtureId = (prefix: string, n: number): string =>
  `${prefix}-${String(n).padStart(4, '0')}`

/**
 * Makes a builder: `const buildRun = defineFixture<Run>(i => ({ id: fixtureId('run', i), ... }))`.
 * `buildRun()` gives item 1, `buildRun({ status: 'failed' })` overrides fields, and
 * `buildRun.list(3)` gives items 1 to 3. Each call without an index takes the next one,
 * `buildRun.reset()` starts again at 1, so a story file is deterministic.
 */
export interface FixtureBuilder<T> {
  (overrides?: Partial<T>, index?: number): T
  list: (count: number, overrides?: Partial<T>) => T[]
  reset: () => void
}

export function defineFixture<T>(make: (index: number) => T): FixtureBuilder<T> {
  let next = 1
  const build = ((overrides: Partial<T> = {}, index?: number): T => {
    const i = index ?? next++
    return { ...make(i), ...overrides }
  }) as FixtureBuilder<T>
  build.list = (count, overrides) =>
    Array.from({ length: count }, (_, k) => ({ ...make(k + 1), ...overrides }))
  build.reset = () => {
    next = 1
  }
  return build
}
