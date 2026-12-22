import * as root from '../../../index'
import * as usage from './index'

// The usage kit is published twice: from the package root and as the
// `@agrippa-io/react-components/usage` subpath (this barrel, a separate Vite
// entry). Both must carry the same components and helpers.
describe('Usage exports', () => {
  const names = [
    'QuotaBar',
    'UsageChart',
    'UsageDonut',
    'UsageTile',
    'formatQuantity',
    'formatPercent',
    'formatUsageBucket',
    'usageStatus',
    'usageRatio',
    'USAGE_CHART_COLORS',
    'DEFAULT_WARN_AT',
  ] as const

  it.each(names)('the usage subpath exports %s', (name) => {
    expect(usage[name]).toBeDefined()
  })

  it.each(names)('the package root exports the same %s', (name) => {
    expect((root as Record<string, unknown>)[name]).toBe(usage[name])
  })
})
