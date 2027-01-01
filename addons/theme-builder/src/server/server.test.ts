// @vitest-environment node
import { mkdtemp, readFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'
// @ts-expect-error plain JavaScript (runs in Node, in the Storybook preset)
import {
  APPS_USING,
  attachSave,
  diffSummary,
  EVENTS,
  loadSchema,
  saveTheme,
  themeFile,
} from '../../server.js'

const root = path.resolve(__dirname, '../../../..')
const def = (id: string) => ({
  id,
  name: 'Acme',
  extends: 'agrippa',
  modes: { light: { mui: { palette: { primary: { main: '#112233' } } } }, dark: {} },
})
const tmp = async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'tb-save-'))
  return dir
}
const fakeGit = (status: string, stat = '') =>
  vi.fn(async (_cmd: string, args: string[]) => ({ stdout: args[0] === 'status' ? status : stat }))

describe('themeFile', () => {
  it('maps a valid id to src/themes/<id>.json', () => {
    expect(themeFile('/r', 'my-theme2')).toBe(path.resolve('/r/src/themes/my-theme2.json'))
  })
  it.each(['../evil', 'a/b', 'A', '1a', '', 'a.b', '..', 'a b', '-a'])('refuses %j', (id) => {
    expect(() => themeFile('/r', id)).toThrow(/must match/)
  })
  it('refuses a non-string id', () => {
    expect(() => themeFile('/r', undefined)).toThrow(/must match/)
  })
})

describe('saveTheme', () => {
  it('validates with the real schema, writes a formatted file, reports created then updated', async () => {
    const dir = await tmp()
    const exec = fakeGit('?? src/themes/acme.json\n')
    const first = await saveTheme({ definition: def('acme') }, { root: dir, exec })
    expect(first).toEqual({
      ok: true,
      file: path.join('src', 'themes', 'acme.json'),
      created: true,
      diff: `${path.join('src', 'themes', 'acme.json')}: new file`,
    })
    const text = await readFile(path.join(dir, 'src/themes/acme.json'), 'utf8')
    expect(text).toBe(`${JSON.stringify(def('acme'), null, 2)}\n`)
    const second = await saveTheme({ definition: def('acme') }, { root: dir, exec })
    expect(second).toMatchObject({ ok: true, created: false })
  })

  it('refuses an id outside the rule and writes nothing', async () => {
    const dir = await tmp()
    const parse = vi.fn()
    for (const id of ['../../etc/passwd', 'a/b', 'UP', undefined]) {
      const r = await saveTheme({ definition: { ...def('x'), id } }, { root: dir, parse })
      expect(r).toMatchObject({ ok: false, error: expect.stringContaining('must match') })
    }
    expect(await saveTheme({}, { root: dir, parse })).toMatchObject({ ok: false })
    expect(parse).not.toHaveBeenCalled()
    await expect(readFile(path.join(dir, 'src/themes'))).rejects.toBeDefined()
  })

  it('refuses a definition the schema rejects', async () => {
    const dir = await tmp()
    const r = await saveTheme({ definition: { id: 'acme', name: 5 } }, { root: dir })
    expect(r).toMatchObject({ ok: false })
    await expect(readFile(path.join(dir, 'src/themes/acme.json'))).rejects.toBeDefined()
  })

  it('reports a non-Error failure as text', async () => {
    const dir = await tmp()
    const r = await saveTheme(
      { definition: def('acme') },
      {
        root: dir,
        parse: () => {
          throw 'boom'
        },
      },
    )
    expect(r).toEqual({ ok: false, error: 'boom' })
  })

  it('asks for confirmation over a theme the apps use, naming them', async () => {
    const dir = await tmp()
    const parse = (d: any) => d
    const ask = await saveTheme({ definition: def('epic-tracker') }, { root: dir, parse })
    expect(ask).toEqual({ ok: false, confirm: { apps: APPS_USING['epic-tracker'] } })
    await expect(readFile(path.join(dir, 'src/themes/epic-tracker.json'))).rejects.toBeDefined()
    const done = await saveTheme(
      { definition: def('epic-tracker'), confirm: true },
      { root: dir, parse, exec: fakeGit('') },
    )
    expect(done).toMatchObject({ ok: true })
  })
})

describe('diffSummary', () => {
  const file = path.join(root, 'src/themes/x.json')
  it('says new file for an added or untracked file', async () => {
    expect(await diffSummary(root, file, fakeGit('A  src/themes/x.json'))).toMatch(/new file/)
  })
  it('says no change when git reports nothing', async () => {
    expect(await diffSummary(root, file, fakeGit(''))).toMatch(/no change/)
  })
  it('gives the shortstat of a changed file', async () => {
    expect(
      await diffSummary(
        root,
        file,
        fakeGit(' M src/themes/x.json', ' 1 file changed, 2 insertions(+)\n'),
      ),
    ).toMatch(/2 insertions/)
    expect(await diffSummary(root, file, fakeGit(' M x', ''))).toMatch(/: changed/)
  })
  it('survives git being unavailable', async () => {
    const exec = vi.fn().mockRejectedValue(new Error('no git'))
    expect(await diffSummary(root, file, exec)).toMatch(/git not available/)
  })
  it('runs the real git by default', async () => {
    expect(typeof (await diffSummary(root, file))).toBe('string')
  })
})

describe('loadSchema and attachSave', () => {
  it('builds the real parser from the TypeScript source', async () => {
    const parse = await loadSchema(root)
    expect(parse(def('acme')).id).toBe('acme')
    expect(() => parse({})).toThrow()
    await loadSchema()
  })

  it('answers each request on the channel with its request id', async () => {
    const handlers: Record<string, (r: unknown) => Promise<void>> = {}
    const channel = { on: (e: string, h: any) => (handlers[e] = h), emit: vi.fn() }
    expect(
      attachSave(channel, { root: await tmp(), parse: (d: any) => d, exec: fakeGit('') }),
    ).toBe(channel)
    await handlers[EVENTS.SAVE]({ requestId: 'r1', definition: def('acme') })
    expect(channel.emit).toHaveBeenCalledWith(
      EVENTS.SAVED,
      expect.objectContaining({ requestId: 'r1', ok: true }),
    )
    await handlers[EVENTS.SAVE](undefined)
    expect(channel.emit).toHaveBeenLastCalledWith(
      EVENTS.SAVED,
      expect.objectContaining({ ok: false }),
    )
  })
})

describe('preset hook', () => {
  it('registers the save listener on the server channel', async () => {
    // @ts-expect-error plain JavaScript preset
    const { experimental_serverChannel } = await import('../../preset.js')
    const channel = { on: vi.fn(), emit: vi.fn() }
    expect(await experimental_serverChannel(channel)).toBe(channel)
    expect(channel.on).toHaveBeenCalledWith(EVENTS.SAVE, expect.any(Function))
  })
})
