import { createDesignTheme } from '../create'
import { registerTheme, getThemeDefinition } from '../registry'
import { parseThemeDefinition, type ThemeDefinition } from '../definition'

// Try a draft in an app (theme-builder-1 D12). Loaded only through a dynamic import behind a
// `process.env.NODE_ENV !== 'production'` check in DesignThemeProvider, so a production bundle
// of an app never contains it. It reads the share-link payload the Storybook addon writes
// (deflate-raw JSON of a draft, base64url) and shares no code with the addon.

/** Query parameter an app in dev mode accepts. */
export const DEV_DRAFT_PARAM = 'designTheme'

const fromBase64Url = (text: string): Uint8Array => {
  const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

const inflate = async (bytes: Uint8Array): Promise<string> => {
  const stream = new DecompressionStream('deflate-raw')
  const writer = stream.writable.getWriter()
  void writer.write(bytes as BufferSource).then(() => writer.close())
  return new Response(stream.readable).text()
}

interface SharedDraft {
  id: string
  name: string
  base: string
  patch: { light: object; dark: object }
}

const isDraft = (v: unknown): v is SharedDraft => {
  const d = v as SharedDraft | null
  return (
    typeof d === 'object' &&
    d !== null &&
    typeof d.id === 'string' &&
    d.id !== '' &&
    typeof d.name === 'string' &&
    typeof d.base === 'string'
  )
}

/** The definition a payload holds, or undefined when it is not one. */
export const definitionFromPayload = async (
  payload: string,
): Promise<ThemeDefinition | undefined> => {
  try {
    const parsed: unknown = JSON.parse(await inflate(fromBase64Url(payload)))
    if (!isDraft(parsed)) return undefined
    return {
      id: parsed.id,
      name: `${parsed.name} (draft)`,
      extends: parsed.base,
      modes: parsed.patch,
    } as ThemeDefinition
  } catch {
    return undefined
  }
}

/** Build, register and return the id of the draft in a query string; undefined when none or bad. */
export const registerDevDraft = async (search: string): Promise<string | undefined> => {
  const payload = new URLSearchParams(search).get(DEV_DRAFT_PARAM)
  if (!payload) return undefined
  const parsed = await definitionFromPayload(payload)
  if (!parsed) return undefined
  // A draft never replaces a theme the app registered itself: it gets its own id.
  const definition = { ...parsed, id: `draft-${parsed.id}` }
  if (!getThemeDefinition(definition.extends as string)) return undefined
  try {
    parseThemeDefinition(definition)
    const options = { resolve: getThemeDefinition }
    createDesignTheme(definition, 'light', options)
    createDesignTheme(definition, 'dark', options)
    registerTheme(definition)
    return definition.id
  } catch {
    return undefined
  }
}
