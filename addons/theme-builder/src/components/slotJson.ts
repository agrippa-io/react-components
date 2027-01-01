import type { JsonValue } from '../../../../src/theme/definition'
import { findComponent } from './propTable'

// Checks the JSON of a component's `styleOverrides` or `variants` (theme-builder-1 2.6)
// and lists the theme's own values the editor offers as completions.

export type SlotField = 'styleOverrides' | 'variants'

export interface SlotIssue {
  path: string
  message: string
}

export type SlotResult = { ok: true; value: JsonValue } | { ok: false; issues: SlotIssue[] }

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const PREFIX = '(root)'

/** Parse and check the text: styleOverrides is `{ slot: style }`, variants is `[{ props, style }]`. */
export const parseSlotJson = (text: string, field: SlotField, component: string): SlotResult => {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch (e) {
    return {
      ok: false,
      issues: [{ path: PREFIX, message: `Not valid JSON: ${(e as Error).message}` }],
    }
  }
  const issues: SlotIssue[] = []
  if (field === 'styleOverrides') {
    if (!isObject(json)) issues.push({ path: PREFIX, message: 'Expected an object of slots' })
    else {
      const slots = findComponent(component)?.slots
      for (const [slot, style] of Object.entries(json)) {
        if (slots && !slots.includes(slot))
          issues.push({ path: slot, message: `Unknown slot; ${component} has ${slots.join(', ')}` })
        else if (!isObject(style))
          issues.push({ path: slot, message: 'Expected an object of styles' })
      }
    }
  } else if (!Array.isArray(json))
    issues.push({ path: PREFIX, message: 'Expected an array of variants' })
  else
    json.forEach((v, i) => {
      if (!isObject(v) || !isObject(v.props))
        issues.push({ path: `${i}.props`, message: 'Expected an object of props to match' })
      if (!isObject(v) || !isObject(v.style))
        issues.push({ path: `${i}.style`, message: 'Expected an object of styles' })
    })
  return issues.length ? { ok: false, issues } : { ok: true, value: json as JsonValue }
}

/**
 * Completions: MUI theme references (`palette.primary.main`, `spacing(2)`), which MUI
 * resolves in `styleOverrides` written as a function; for JSON, the resolved value is
 * offered alongside.
 */
export interface Completion {
  /** The text inserted, a resolved value. */
  value: string
  /** Its theme reference, shown as the label. */
  reference: string
}

const walk = (node: unknown, trail: string[], out: Completion[]) => {
  if (typeof node === 'string' && trail.length)
    out.push({ value: node, reference: trail.join('.') })
  else if (isObject(node)) for (const [k, v] of Object.entries(node)) walk(v, [...trail, k], out)
}

export const completionsFor = (theme: {
  palette?: unknown
  spacing?: (n: number) => string | number
}): Completion[] => {
  const out: Completion[] = []
  walk(theme.palette, ['palette'], out)
  if (theme.spacing)
    for (const n of [0.5, 1, 2, 3, 4, 6, 8])
      out.push({ value: String(theme.spacing(n)), reference: `spacing(${n})` })
  return out.filter((c) => c.value !== '' && !c.reference.endsWith('mode'))
}
