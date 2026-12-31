import { z } from 'zod'
import type { ThemeOptions } from '@mui/material/styles'

// A theme as data (design-system-1 D6): JSON only, so a builder can edit, save
// and share one. createDesignTheme (3.2) turns a definition and a mode into a
// MUI theme; this file is the type and its schema.

/** A JSON value: what a definition may hold. No functions, no undefined. */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue }

export const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number().finite(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ]),
)

const nonEmpty = z.string().min(1)

/** One status tone: the colour, the text on it and the tint behind a chip or banner. */
export const statusToneSchema = z.object({
  main: nonEmpty,
  contrastText: nonEmpty.optional(),
  background: nonEmpty.optional(),
  border: nonEmpty.optional(),
})
export type StatusTone = z.infer<typeof statusToneSchema>

/**
 * The values MUI has no key for. Every group is optional, so a definition that
 * `extends` another sets only what differs; extra named tokens (a portal's
 * environment colours, say) are allowed as JSON.
 */
export const themeTokensSchema = z.looseObject({
  /** Named tones: success, warning, error, info, neutral, … */
  status: z.record(z.string(), statusToneSchema).optional(),
  /** Series colours for charts, in order. */
  chart: z.array(nonEmpty).optional(),
  /** Backgrounds: page, panel, raised, … */
  surface: z.record(z.string(), nonEmpty).optional(),
  /** Borders and dividers: default, strong, subtle, … */
  line: z.record(z.string(), nonEmpty).optional(),
  /** Font stacks: body, heading, mono, … */
  font: z.record(z.string(), nonEmpty).optional(),
  /** Sizes MUI has no key for: base font size, table row height, … (number = px, string = any CSS length). */
  size: z.record(z.string(), z.union([z.number().finite(), nonEmpty])).optional(),
  /** Shell dimensions in px: `sideNavWidth`, `topBarHeight`, … */
  layout: z.record(z.string(), z.number().finite()).optional(),
})
export type ThemeTokens = z.infer<typeof themeTokensSchema>

/** MUI `ThemeOptions` as JSON: the schema checks the JSON shape, TypeScript the MUI one. */
const themeOptionsSchema = z.record(
  z.string(),
  jsonValueSchema,
) as unknown as z.ZodType<ThemeOptions>

/** One mode of a theme: MUI options plus tokens. */
export const themeModeDefinitionSchema = z.object({
  mui: themeOptionsSchema.optional(),
  tokens: themeTokensSchema.optional(),
})
export type ThemeModeDefinition = z.infer<typeof themeModeDefinitionSchema>

export const themeDefinitionSchema = z.object({
  /** Registry key: lower-case letters, digits and hyphens. */
  id: z.string().regex(/^[a-z][a-z0-9-]*$/, 'lower-case letters, digits and hyphens'),
  /** Name shown in a theme selector. */
  name: nonEmpty,
  /** Id of the definition this one builds on; its modes are merged under this one's. */
  extends: z
    .string()
    .regex(/^[a-z][a-z0-9-]*$/)
    .optional(),
  modes: z.object({ light: themeModeDefinitionSchema, dark: themeModeDefinitionSchema }),
})
export type ThemeDefinition = z.infer<typeof themeDefinitionSchema>

/** Validate a definition (throws a ZodError) and return it typed. */
export const parseThemeDefinition = (input: unknown): ThemeDefinition =>
  themeDefinitionSchema.parse(input)
