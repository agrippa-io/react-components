// Save to the repo (theme-builder-1 4.5): runs in Node inside `storybook dev` only. The preset
// registers it on the server channel; a static build has no server, so nothing can write.
import { execFile } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)

export const ID_PATTERN = /^[a-z][a-z0-9-]*$/

/** Themes the apps render; saving over one changes their page baselines. */
export const APPS_USING = {
  agrippa: [
    'react-stockmarket',
    'react-docs',
    'react-cost-planner',
    'react-runbooks',
    'react-ai-providers',
    'react-support',
    'react-flags',
  ],
  'dev-portal': ['react-dev-portal'],
  'epic-tracker': ['react-epic-tracker'],
}

const defaultRoot = fileURLToPath(new URL('../../', import.meta.url))

/** `src/themes/<id>.json` inside `root`; throws for an id outside the rule or a path that escapes the folder. */
export const themeFile = (root, id) => {
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
    throw new Error(`Theme id "${String(id)}" must match ${ID_PATTERN}`)
  }
  const dir = path.resolve(root, 'src', 'themes')
  const file = path.resolve(dir, `${id}.json`)
  if (path.dirname(file) !== dir) throw new Error(`Refusing to write outside ${dir}`)
  return file
}

/** The zod parser of the definition, built from its TypeScript source (no copy to keep in step). */
export const loadSchema = async (root = defaultRoot) => {
  const { build } = await import('esbuild')
  const result = await build({
    entryPoints: [path.join(root, 'src/theme/definition/definition.ts')],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    logLevel: 'silent',
  })
  const source = result.outputFiles[0].text
  const mod = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`)
  return mod.parseThemeDefinition
}

/** One line on what git says about the file after the write. */
export const diffSummary = async (root, file, exec = run) => {
  const rel = path.relative(root, file)
  try {
    const status = (await exec('git', ['status', '--porcelain', '--', rel], { cwd: root })).stdout
    if (status.startsWith('??') || status.startsWith('A')) return `${rel}: new file`
    if (status.trim() === '') return `${rel}: no change`
    const stat = (await exec('git', ['diff', '--shortstat', '--', rel], { cwd: root })).stdout
    return `${rel}: ${stat.trim() || 'changed'}`
  } catch {
    return `${rel}: git not available`
  }
}

/**
 * Validates and writes one definition. Resolves to `{ ok: true, file, created, diff }`,
 * `{ ok: false, confirm: { apps } }` when a theme the apps use needs a yes, or `{ ok: false, error }`.
 */
export const saveTheme = async (request, options = {}) => {
  const { root = defaultRoot, parse, exec } = options
  try {
    const file = themeFile(root, request?.definition?.id)
    const definition = (parse ?? (await loadSchema()))(request.definition)
    const apps = APPS_USING[definition.id]
    if (apps && !request.confirm) return { ok: false, confirm: { apps } }
    const created = await readFile(file).then(
      () => false,
      () => true,
    )
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, `${JSON.stringify(definition, null, 2)}\n`)
    return {
      ok: true,
      file: path.relative(root, file),
      created,
      diff: await diffSummary(root, file, exec),
    }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) }
  }
}

export const EVENTS = {
  SAVE: 'agrippa/theme-builder/save',
  SAVED: 'agrippa/theme-builder/saved',
}

/** Listens for save requests on Storybook's server channel and answers each one. */
export const attachSave = (channel, options) => {
  channel.on(EVENTS.SAVE, async (request) => {
    const result = await saveTheme(request, options)
    channel.emit(EVENTS.SAVED, { requestId: request?.requestId, ...result })
  })
  return channel
}
