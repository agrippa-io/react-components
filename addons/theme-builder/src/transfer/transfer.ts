import { themeDefinitionSchema } from '../../../../src/theme/definition'
import { resolveDraft } from '../draft'
import type { Draft } from '../draft'
import { parseRaw } from '../raw'
import type { RawIssue } from '../raw'

// Pure half of import and export (theme-builder-1 4.3): a draft as a JSON file or a TypeScript
// file, and a JSON definition read back as a validated draft.

export type ExportFormat = 'json' | 'ts'

export interface ExportedFile {
  filename: string
  mime: string
  text: string
}

/** `my-theme` becomes `myTheme`: a kebab-case id as a TypeScript identifier. */
export const identifierOf = (id: string): string =>
  id.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase())

/** The resolved definition (base as `extends`) as formatted JSON. */
export const exportJson = (draft: Draft): string =>
  `${JSON.stringify(resolveDraft(draft), null, 2)}\n`

/** The definition as a TypeScript module, with the `createDesignTheme` calls that use it outside the platform. */
export const exportTs = (draft: Draft): string => {
  const name = identifierOf(draft.id)
  const body = JSON.stringify(resolveDraft(draft), null, 2)
  return [
    `import {`,
    `  createDesignTheme,`,
    `  getThemeDefinition,`,
    `  type ThemeDefinition,`,
    `} from '@agrippa-io/react-components'`,
    ``,
    `export const ${name}: ThemeDefinition = ${body}`,
    ``,
    `// Use it outside the platform: \`extends\` is looked up with \`resolve\`.`,
    `// Register \`${name}\` first (registerTheme) if another theme extends it.`,
    `export const ${name}Light = createDesignTheme(${name}, 'light', { resolve: getThemeDefinition })`,
    `export const ${name}Dark = createDesignTheme(${name}, 'dark', { resolve: getThemeDefinition })`,
    ``,
  ].join('\n')
}

/** The file to download for a format. */
export const exportFile = (draft: Draft, format: ExportFormat): ExportedFile =>
  format === 'json'
    ? { filename: `${draft.id}.json`, mime: 'application/json', text: exportJson(draft) }
    : { filename: `${draft.id}.ts`, mime: 'text/typescript', text: exportTs(draft) }

export type ImportResult = { ok: true; draft: Draft } | { ok: false; issues: RawIssue[] }

/**
 * Read a JSON definition as a draft. The schema checks it; its `extends` (or, without one, the
 * `fallbackBase`) must be one of the `bases`. Nothing is applied on a problem.
 */
export const importJson = (text: string, bases: string[], fallbackBase: string): ImportResult => {
  const parsed = parseRaw(text, 'definition')
  if (!parsed.ok) return parsed
  const def = themeDefinitionSchema.parse(JSON.parse(text))
  const base = def.extends ?? fallbackBase
  if (!bases.includes(base)) {
    return {
      ok: false,
      issues: [
        { path: 'extends', message: `Unknown base theme "${base}" (have: ${bases.join(', ')})` },
      ],
    }
  }
  const start: Draft = {
    id: def.id,
    name: def.name,
    base,
    patch: { light: {}, dark: {} },
    linked: [],
  }
  return { ok: true, draft: parsed.edit(start) }
}
