import { z } from 'zod'
import { themeDefinitionSchema, themeModeDefinitionSchema } from '../../../../src/theme/definition'
import { resolveDraft } from '../draft'
import type { Draft } from '../draft'

// Pure half of the Raw JSON tab (theme-builder-1 2.7): print a draft as text and read text
// back into a draft, with every problem named by its path.

export type RawView = 'definition' | 'patch'

export interface RawIssue {
  /** Dot-joined path of the problem, `(root)` for the whole document. */
  path: string
  message: string
}

export type RawResult =
  | { ok: true; edit: (draft: Draft) => Draft }
  | { ok: false; issues: RawIssue[] }

const patchSchema = z.object({ light: themeModeDefinitionSchema, dark: themeModeDefinitionSchema })

/** The text of one view: the resolved definition (base as `extends`) or the bare patch. */
export const printRaw = (draft: Draft, view: RawView): string =>
  JSON.stringify(view === 'definition' ? resolveDraft(draft) : draft.patch, null, 2)

const fromZod = (error: z.ZodError): RawIssue[] =>
  error.issues.map((i) => ({
    path: i.path.length ? i.path.join('.') : '(root)',
    message: i.message,
  }))

/** Read text as JSON and check it against the schema of the view. */
export const parseRaw = (text: string, view: RawView): RawResult => {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch (e) {
    return {
      ok: false,
      issues: [{ path: '(root)', message: `Not valid JSON: ${(e as Error).message}` }],
    }
  }
  if (view === 'patch') {
    const r = patchSchema.safeParse(json)
    return r.success
      ? { ok: true, edit: (d) => ({ ...d, patch: r.data }) }
      : { ok: false, issues: fromZod(r.error) }
  }
  const r = themeDefinitionSchema.safeParse(json)
  return r.success
    ? {
        ok: true,
        edit: (d) => ({
          ...d,
          id: r.data.id,
          name: r.data.name,
          base: r.data.extends ?? d.base,
          patch: r.data.modes,
        }),
      }
    : { ok: false, issues: fromZod(r.error) }
}
