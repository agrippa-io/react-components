import type { SettingEntryItem, SettingScopeModel, TrackerJsonValue } from '../../types/groupC'

// How a setting is edited. The tracker service carries each key's value, default and scopes but
// not its type, so the shape of the keys it knows (the registry in the service's `src/lib/settings`)
// lives here and the rest is inferred from the default.

export type SettingControl =
  | { kind: 'switch' }
  | { kind: 'select'; options: readonly string[] }
  | {
      kind: 'number'
      integer: boolean
      min?: number
      max?: number
      nullable: boolean
      unit?: 'usd'
    }
  /** Seconds, typed as `3600`, `45m`, `1h30m` or `90s`; the service turns text into seconds. */
  | { kind: 'duration'; nullable: boolean }
  | { kind: 'text' }
  /** A list of blocker categories (`personOnly`), ticked one by one; the fixed ones can't be unticked. */
  | { kind: 'categories' }
  /** Anything else: the value as JSON. */
  | { kind: 'json' }

/** The blocker categories (the service's `PERSON_CATEGORIES`), with what each covers. */
export const PERSON_CATEGORIES = [
  { key: 'credential', label: 'Credential', covers: 'a credential, secret, key or account' },
  { key: 'spending', label: 'Spending', covers: 'spending money or paid provider usage' },
  {
    key: 'release',
    label: 'Release',
    covers: 'an npm release staged for approval, or any 2FA code',
  },
  { key: 'production', label: 'Production', covers: 'real cloud, stage or production' },
  { key: 'data_loss', label: 'Data loss', covers: 'deleting data that cannot be rebuilt' },
  { key: 'tool_approval', label: 'Tool approval', covers: 'a permission the session was denied' },
  { key: 'human_gate', label: 'Human gate', covers: 'work behind a human gate' },
  { key: 'person_action', label: 'Person action', covers: 'something only a person can do' },
] as const

export type PersonCategoryKey = (typeof PERSON_CATEGORIES)[number]['key']

/** The categories the `personOnly` setting can never drop: the service adds them back to any list. */
export const PERSON_ONLY_FIXED: readonly string[] = ['human_gate', 'spending', 'production']

export const categoryLabel = (key: string) =>
  PERSON_CATEGORIES.find((c) => c.key === key)?.label ?? key

/** Which categories a stored `personOnly` value lists (anything else is ignored), the fixed ones always among them. */
export function personOnlyList(value: unknown): PersonCategoryKey[] {
  const listed = Array.isArray(value) ? value : []
  return PERSON_CATEGORIES.filter(
    (c) => PERSON_ONLY_FIXED.includes(c.key) || listed.includes(c.key),
  ).map((c) => c.key)
}

/** `personOnly` with one category ticked or unticked; the fixed ones can't be unticked. */
export function togglePersonOnly(value: unknown, key: string, on: boolean): PersonCategoryKey[] {
  if (PERSON_ONLY_FIXED.includes(key)) return personOnlyList(value)
  const list = personOnlyList(value).filter((k) => k !== key)
  return personOnlyList(on ? [...list, key] : list)
}

const PERMISSION_MODES = ['auto', 'default', 'acceptEdits', 'plan', 'bypassPermissions'] as const

const KNOWN: Record<string, SettingControl> = {
  mergeMethod: { kind: 'select', options: ['auto', 'merge', 'squash', 'rebase'] },
  gate: { kind: 'select', options: ['none', 'human'] },
  escalation: { kind: 'select', options: ['coordinator-first', 'user'] },
  decisions: { kind: 'select', options: ['recommended', 'ask'] },
  personOnly: { kind: 'categories' },
  'permissionMode.epic': { kind: 'select', options: PERMISSION_MODES },
  'permissionMode.stage': { kind: 'select', options: PERMISSION_MODES },
  'permissionMode.step': { kind: 'select', options: PERMISSION_MODES },
  maxParallelSessions: { kind: 'number', integer: true, min: 1, max: 64, nullable: false },
  autoRetry: { kind: 'number', integer: true, min: 0, max: 10, nullable: false },
  sessionBudgetUsd: {
    kind: 'number',
    integer: false,
    min: 0,
    max: 10_000,
    nullable: true,
    unit: 'usd',
  },
  inputTimeout: { kind: 'duration', nullable: true },
}

/** The control for a key: the known shape, else one inferred from the default (a switch for a boolean, and so on). */
export function settingControl(entry: Pick<SettingEntryItem, 'key' | 'default'>): SettingControl {
  const known = KNOWN[entry.key]
  if (known) return known
  switch (typeof entry.default) {
    case 'boolean':
      return { kind: 'switch' }
    case 'number':
      return { kind: 'number', integer: Number.isInteger(entry.default), nullable: false }
    case 'string':
      return { kind: 'text' }
    default:
      return { kind: 'json' }
  }
}

/** Short duration text: `1h30m`, `45m`, `90s` → `1m30s`; whole hours and minutes only where they apply. */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const text = `${h ? `${h}h` : ''}${m ? `${m}m` : ''}${s ? `${s}s` : ''}`
  return text || '0s'
}

/** What `null` means for a key: no limit for a number, never for a duration. */
const nullText = (control: SettingControl) => (control.kind === 'duration' ? 'never' : 'no limit')

/** A value as people read it: on / off, `1h`, `$20`, `no limit`. */
export function formatSettingValue(control: SettingControl, value: unknown): string {
  if (value === undefined) return '—'
  if (value === null) return nullText(control)
  if (typeof value === 'boolean') return value ? 'on' : 'off'
  if (control.kind === 'duration' && typeof value === 'number') return formatDuration(value)
  if (control.kind === 'number' && control.unit === 'usd' && typeof value === 'number')
    return `$${value}`
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (control.kind === 'categories' && Array.isArray(value)) {
    return value.map((c) => categoryLabel(String(c))).join(', ') || 'none'
  }
  return JSON.stringify(value)
}

/** The text a field starts from: empty for `null`, a duration as `1h30m`, JSON for anything structured. */
export function settingInputText(control: SettingControl, value: unknown): string {
  if (value === null || value === undefined) return ''
  if (control.kind === 'duration' && typeof value === 'number') return formatDuration(value)
  if (control.kind === 'json' || control.kind === 'categories') return JSON.stringify(value)
  return String(value)
}

export type ParsedSettingInput =
  | { ok: true; value: TrackerJsonValue }
  | { ok: false; error: string }

const DURATION = /^(?:\d+h)?(?:\d+m)?(?:\d+s)?$/

/**
 * A field's text as the value to store, or why it can't be. The service checks it again; this
 * only catches what the field can tell on its own. Empty means `null` where the key allows it.
 */
export function parseSettingInput(control: SettingControl, raw: string): ParsedSettingInput {
  const text = raw.trim()
  if (control.kind === 'number' || control.kind === 'duration') {
    if (text === '')
      return control.nullable ? { ok: true, value: null } : { ok: false, error: 'Enter a value' }
  }
  if (control.kind === 'number') {
    const n = Number(text)
    if (!Number.isFinite(n)) return { ok: false, error: 'Enter a number' }
    if (control.integer && !Number.isInteger(n)) return { ok: false, error: 'Enter a whole number' }
    if (control.min !== undefined && n < control.min)
      return { ok: false, error: `At least ${control.min}` }
    if (control.max !== undefined && n > control.max)
      return { ok: false, error: `At most ${control.max}` }
    return { ok: true, value: n }
  }
  if (control.kind === 'duration') {
    if (/^\d+$/.test(text)) {
      return Number(text) >= 1
        ? { ok: true, value: Number(text) }
        : { ok: false, error: 'At least 1 second' }
    }
    if (!DURATION.test(text))
      return { ok: false, error: 'Seconds, or a duration like 45m, 1h30m or 90s' }
    return { ok: true, value: text }
  }
  if (control.kind === 'json') {
    try {
      return { ok: true, value: JSON.parse(text) as TrackerJsonValue }
    } catch {
      return { ok: false, error: 'Enter JSON' }
    }
  }
  // text (a switch or a select never types)
  return text ? { ok: true, value: text } : { ok: false, error: 'Enter a value' }
}

/** Where an effective value comes from, in words: `default`, `global`, `epic shared-libs-1`, `slice SL-4`. */
export function sourceLabel(
  entry: Pick<SettingEntryItem, 'source' | 'sourceLabel'>,
  view: Pick<SettingScopeModel, 'epicKey' | 'sliceKey'>,
): string {
  if (entry.sourceLabel) return entry.sourceLabel
  switch (entry.source) {
    case 'epic':
      return `epic ${view.epicKey ?? ''}`.trim()
    case 'slice':
      return `slice ${view.sliceKey ?? ''}`.trim()
    default:
      return entry.source
  }
}

/** How a row's value got there: set at this scope, inherited from one above, or the default. */
export type SettingOrigin = 'here' | 'inherited' | 'default'

export function settingOrigin(
  entry: Pick<SettingEntryItem, 'source'>,
  view: Pick<SettingScopeModel, 'scope'>,
): SettingOrigin {
  if (entry.source === 'default') return 'default'
  return entry.source === view.scope ? 'here' : 'inherited'
}

/** A ceiling as people read it: `at most 8`, `only merge, squash`. */
export function formatCeiling(
  control: SettingControl,
  ceiling: { max?: number; allowed?: unknown[] },
): string {
  const parts: string[] = []
  if (ceiling.max !== undefined) parts.push(`at most ${formatSettingValue(control, ceiling.max)}`)
  if (ceiling.allowed)
    parts.push(`only ${ceiling.allowed.map((v) => formatSettingValue(control, v)).join(', ')}`)
  return parts.join(', ')
}
