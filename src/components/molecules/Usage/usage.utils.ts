// Shared helpers for the usage components (usage-metering-1 7.2).
//
// The usage service sends quantities as decimal strings (they can pass
// Number.MAX_SAFE_INTEGER in theory; in practice a period's usage fits a
// double), so every component takes `number | string` and reads it here.

/** A quota's state: below the warning share, from it, from 100%, or no limit at all. */
export type UsageStatus = 'ok' | 'warning' | 'exceeded' | 'unlimited'

/** The share of a limit at which a quota turns `warning` (the service's soft threshold, D6). */
export const DEFAULT_WARN_AT = 0.8

export type Quantity = number | string

/** A quantity as a number: decimal strings parsed, anything unreadable is 0. */
export const toQuantity = (value: Quantity | null | undefined): number => {
  if (value === null || value === undefined || value === '') return 0
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : 0
}

/** `used / limit`, or null when there is no limit or it is 0 (no share to show). */
export const usageRatio = (used: Quantity, limit: Quantity | null | undefined): number | null => {
  if (limit === null || limit === undefined) return null
  const l = toQuantity(limit)
  return l > 0 ? toQuantity(used) / l : null
}

/**
 * The status the service would report: `exceeded` from 100%, `warning` from
 * `warnAt`, else `ok`. No limit is `unlimited`; a zero limit is exceeded by any use.
 */
export const usageStatus = (
  used: Quantity,
  limit: Quantity | null | undefined,
  warnAt = DEFAULT_WARN_AT,
): UsageStatus => {
  if (limit === null || limit === undefined) return 'unlimited'
  const u = toQuantity(used)
  const l = toQuantity(limit)
  if (l <= 0) return u > 0 ? 'exceeded' : 'ok'
  const ratio = u / l
  if (ratio >= 1) return 'exceeded'
  return ratio >= warnAt ? 'warning' : 'ok'
}

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })
const full = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

/** `1.2K`, `8.6M`: a quantity short enough for a tile or an axis. `compact: false` gives `8,600,000`. */
export const formatQuantity = (
  value: Quantity,
  { compact: short = true }: { compact?: boolean } = {},
): string => (short ? compact : full).format(toQuantity(value))

/** `86%`, `107.5%`; '' for no ratio. Rounded down to one decimal, like the service's `percentUsed`. */
export const formatPercent = (ratio: number | null): string =>
  ratio === null ? '' : `${Math.floor(ratio * 1000) / 10}%`

/** A unit after a quantity, pluralised plainly: `1 request`, `2 requests`, `3 tokens`. */
export const withUnit = (text: string, value: Quantity, unit?: string): string => {
  if (!unit) return text
  return `${text} ${toQuantity(value) === 1 || unit.endsWith('s') ? unit : `${unit}s`}`
}

/** The MUI palette colour for each status. */
export const STATUS_COLOR: Record<UsageStatus, 'success' | 'warning' | 'error' | 'primary'> = {
  ok: 'success',
  warning: 'warning',
  exceeded: 'error',
  unlimited: 'primary',
}
