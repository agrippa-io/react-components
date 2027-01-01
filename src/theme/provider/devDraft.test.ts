import { describe, expect, it } from 'vitest'

import { getThemeDefinition } from '../registry'
import { definitionFromPayload, registerDevDraft } from './devDraft'

const encode = async (obj: unknown): Promise<string> => {
  const stream = new CompressionStream('deflate-raw')
  const w = stream.writable.getWriter()
  void w.write(new TextEncoder().encode(JSON.stringify(obj))).then(() => w.close())
  const bytes = new Uint8Array(await new Response(stream.readable).arrayBuffer())
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const draft = {
  id: 'try-me',
  name: 'Try me',
  base: 'agrippa',
  patch: { light: { mui: { palette: { primary: { main: '#123456' } } } }, dark: {} },
  linked: [],
}

describe('dev draft', () => {
  it('reads a share payload as a definition', async () => {
    const def = await definitionFromPayload(await encode(draft))
    expect(def).toMatchObject({ id: 'try-me', extends: 'agrippa' })
  })

  it('rejects garbage and wrong shapes', async () => {
    expect(await definitionFromPayload('!!!')).toBeUndefined()
    expect(await definitionFromPayload(await encode({ nope: 1 }))).toBeUndefined()
  })

  it('registers the draft under its own id, never over a built-in', async () => {
    const id = await registerDevDraft(`?designTheme=${await encode({ ...draft, id: 'agrippa' })}`)
    expect(id).toBe('draft-agrippa')
    expect(getThemeDefinition('agrippa')?.name).not.toMatch(/draft/)
  })

  it('returns nothing without the parameter or with an unknown base', async () => {
    expect(await registerDevDraft('')).toBeUndefined()
    expect(
      await registerDevDraft(`?designTheme=${await encode({ ...draft, base: 'nope' })}`),
    ).toBeUndefined()
  })

  it('returns nothing for a payload that is not a draft', async () => {
    expect(await registerDevDraft('?designTheme=!!!')).toBeUndefined()
  })

  it('returns nothing when the theme cannot be built', async () => {
    const bad = { ...draft, patch: { light: 'not a mode', dark: {} } }
    expect(await registerDevDraft(`?designTheme=${await encode(bad)}`)).toBeUndefined()
  })
})
