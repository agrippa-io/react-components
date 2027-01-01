import { createDraft } from '../draft'
import type { Draft, Mode } from '../draft'
import type { ThemeModeDefinition } from '../../../../src/theme/definition'

/** "extends" starts empty and builds on the base; "copy" starts with every value of the base in the patch. */
export type NewThemeKind = 'extend' | 'copy'

export interface NewThemeInput {
  id: string
  name: string
  base: string
  kind: NewThemeKind
}

export interface NewThemeContext {
  /** Ids already taken in the registry. */
  existingIds: string[]
  /** A mode of a registered theme with everything it extends merged in (for a full copy). */
  resolveMode: (base: string, mode: Mode) => ThemeModeDefinition
}

/** Same rule as the theme schema and the save to the repo (4.5). */
export const ID_PATTERN = /^[a-z][a-z0-9-]*$/

export interface NewThemeErrors {
  id?: string
  name?: string
  base?: string
}

/** What is wrong with the input, by field; an empty object means it can start. */
export const validateNewTheme = (input: NewThemeInput, existingIds: string[]): NewThemeErrors => {
  const errors: NewThemeErrors = {}
  if (!ID_PATTERN.test(input.id))
    errors.id = 'Use lower-case letters, digits and hyphens, starting with a letter'
  else if (existingIds.includes(input.id)) errors.id = `"${input.id}" is already a theme`
  if (input.name.trim() === '') errors.name = 'Give the theme a name'
  if (!existingIds.includes(input.base)) errors.base = `"${input.base}" is not a registered theme`
  return errors
}

/** A suggested id for a name: lower-case, hyphens between words, a letter first. */
export const slugify = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^[^a-z]+/, '')
    .replace(/-+$/, '')

/** The draft a "New from…" starts; throws when the input is invalid (call `validateNewTheme` first). */
export const startNewTheme = (input: NewThemeInput, context: NewThemeContext): Draft => {
  const errors = validateNewTheme(input, context.existingIds)
  const first = Object.values(errors)[0]
  if (first) throw new Error(first)
  const draft = createDraft({ id: input.id, name: input.name.trim(), base: input.base })
  if (input.kind === 'extend') return draft
  return {
    ...draft,
    patch: {
      light: context.resolveMode(input.base, 'light'),
      dark: context.resolveMode(input.base, 'dark'),
    },
  }
}
