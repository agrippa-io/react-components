import type { GuideSectionItem, GuideSectionStateKey, HandBackFieldItem } from '../../types/groupC'

// The guide's rules (operator-actions-0 9.2): which section is current, the parts of a section's
// body to keep collapsed, and the hand-back checks the service runs (8.2, D14), mirrored so the
// form refuses a token-shaped value before it leaves the page.

/** Done or skipped: the section is behind the person. */
export const isFinished = (state: GuideSectionStateKey | undefined): boolean =>
  state === 'done' || state === 'skipped'

/** The first section not done or skipped (the one shown open), or null when every one is. */
export function currentSectionId(sections: GuideSectionItem[]): string | null {
  return sections.find((s) => !isFinished(s.progress?.state))?.id ?? null
}

/** A section body split into what shows and the `Troubleshooting` / `Rotation` parts that start collapsed. */
export interface SectionBody {
  main: string
  collapsed: { title: string; body: string }[]
}

const COLLAPSED_HEADING = /^#{1,6}\s+((?:troubleshooting|rotation)\b.*)$/i
const ANY_HEADING = /^#{1,6}\s+/

/**
 * Split a section's markdown at its `Troubleshooting` and `Rotation` headings
 * (any level): each such heading and what follows it, up to the next heading,
 * goes to `collapsed`; the rest stays in `main`.
 */
export function splitSectionBody(body: string | undefined): SectionBody {
  const main: string[] = []
  const collapsed: SectionBody['collapsed'] = []
  let open: { title: string; lines: string[] } | null = null
  const flush = (part: { title: string; lines: string[] } | null) => {
    if (part) collapsed.push({ title: part.title, body: part.lines.join('\n').trim() })
  }
  for (const line of (body ?? '').split('\n')) {
    const hit = COLLAPSED_HEADING.exec(line.trim())
    if (hit || ANY_HEADING.test(line.trim())) {
      flush(open)
      open = hit ? { title: hit[1]!.trim(), lines: [] } : null
      if (!hit) main.push(line)
      continue
    }
    ;(open ? open.lines : main).push(line)
  }
  flush(open)
  return { main: main.join('\n').trim(), collapsed }
}

/** Token-shaped text (D4, D14), as the service checks it (8.2 `secretShape`). */
const TOKEN_PATTERNS: { name: string; re: RegExp }[] = [
  { name: 'a GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{16,}/ },
  { name: 'a GitHub fine-grained token', re: /\bgithub_pat_[A-Za-z0-9_]{16,}/ },
  { name: 'an npm token', re: /\bnpm_[A-Za-z0-9]{16,}/ },
  { name: 'a PyPI token', re: /\bpypi-[A-Za-z0-9_-]{16,}/ },
  { name: 'a Grafana service account token', re: /\bglsa_[A-Za-z0-9_]{16,}/ },
  { name: 'a PEM block', re: /-----BEGIN [A-Z0-9 ]+-----/ },
]

/** A run of 32 or more base64 / hex characters with a digit in it: the body of a key or token. */
const LONG_RUN = /[A-Za-z0-9+/]{32,}={0,2}/g

/** A container image digest, exactly `sha256:` + 64 lowercase hex: public, and what a recipe may ask to be handed back. */
const IMAGE_DIGEST = /\bsha256:[0-9a-f]{64}(?![0-9A-Za-z+/])/g

/** Why `text` looks like a secret (`'a GitHub token'`, …), or null. `longRuns` also refuses a ≥ 32-character base64 / hex run. */
export function secretShape(text: string, opts: { longRuns?: boolean } = {}): string | null {
  for (const p of TOKEN_PATTERNS) if (p.re.test(text)) return p.name
  if (opts.longRuns) {
    for (const run of text.replace(IMAGE_DIGEST, '').match(LONG_RUN) ?? []) {
      if (/\d/.test(run)) return 'a long base64 or hex string (a key or token)'
    }
  }
  return null
}

/** `fingerprint` values: `SHA256:<base64>`, `MD5:`/colon-separated hex, or a 40-hex (GPG) fingerprint with optional spaces. */
const FINGERPRINT =
  /^(?:(?:SHA256|SHA1|SHA384|SHA512):[A-Za-z0-9+/]{20,88}={0,2}|(?:MD5:)?[0-9a-fA-F]{2}(?::[0-9a-fA-F]{2}){15,63}|[0-9A-Fa-f]{4}(?: ?[0-9A-Fa-f]{4}){9,15})$/

const MAX_VALUE = {
  name: 200,
  id: 200,
  url: 2000,
  fingerprint: 200,
  choice: 64,
  text: 2000,
} as const

/** Why `value` is no good for `field`, or null: the service's 8.2 rules. Hand-back values are never secrets (D14). */
export function handBackValueRefusal(field: HandBackFieldItem, value: string): string | null {
  const v = value.trim()
  if (!v) return `${field.name} is empty`
  if (v.length > MAX_VALUE[field.kind]) {
    return `${field.name} is longer than ${MAX_VALUE[field.kind]} characters`
  }
  const secret = (shape: string | null) =>
    shape
      ? `${field.name} looks like ${shape}: hand back names, ids, URLs and fingerprints, never a secret (D14)`
      : null
  switch (field.kind) {
    case 'choice':
      return (field.options ?? []).some((o) => o.value === v)
        ? null
        : `${field.name} must be one of ${(field.options ?? []).map((o) => o.value).join(', ')}`
    case 'fingerprint':
      if (!FINGERPRINT.test(v)) {
        return `${field.name} is not a fingerprint (SHA256:…, colon-separated hex, or a 40-hex key fingerprint)`
      }
      return secret(secretShape(v))
    case 'url': {
      let url: URL
      try {
        url = new URL(v)
      } catch {
        return `${field.name} is not a URL`
      }
      if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        return `${field.name} must be an http(s) URL`
      }
      if (url.username || url.password) return secret('a URL with credentials in it')
      return secret(secretShape(v) ?? secretShape(url.search + url.hash, { longRuns: true }))
    }
    default:
      return secret(secretShape(v, { longRuns: true }))
  }
}

/** Each field's problem, by name (an empty object when the hand-back can go): a required field left empty, or a refused value. */
export function handBackErrors(
  fields: HandBackFieldItem[],
  values: Record<string, string>,
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const f of fields) {
    const v = values[f.name] ?? ''
    if (!v.trim()) {
      if (f.required) out[f.name] = `${f.label} is required`
      continue
    }
    const why = handBackValueRefusal(f, v)
    if (why) out[f.name] = why
  }
  return out
}

/** The values to send: trimmed, empty optional fields left out. */
export function handBackValues(
  fields: HandBackFieldItem[],
  values: Record<string, string>,
): Record<string, string> {
  return Object.fromEntries(
    fields.flatMap((f) => (values[f.name]?.trim() ? [[f.name, values[f.name]!.trim()]] : [])),
  )
}

/** The hand-back fields a `handBack` section asks for: those it names, else all of them. */
export function sectionFields(
  section: GuideSectionItem,
  fields: HandBackFieldItem[],
): HandBackFieldItem[] {
  return section.fields?.length ? fields.filter((f) => section.fields!.includes(f.name)) : fields
}
