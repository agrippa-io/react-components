import { parseThemeDefinition, type ThemeDefinition } from '../definition'

/** The definitions of the `src/themes/*.json` modules (a JSON module's default export), in file-name order, validated. */
export const loadThemeFiles = (modules: Record<string, unknown>): ThemeDefinition[] =>
  Object.keys(modules)
    .sort()
    .map((file) => {
      const mod = modules[file] as { default?: unknown }
      try {
        return parseThemeDefinition(mod.default ?? mod)
      } catch (error) {
        throw new Error(`Theme file ${file} is not a valid definition: ${(error as Error).message}`)
      }
    })
