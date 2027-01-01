// @vitest-environment node
import path from 'path'
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { describe, expect, it } from 'vitest'

// D12: the draft parameter is a dev-mode feature. Bundle an app entry for each mode and check
// the production bundle has no trace of it (the parameter name, the payload decoder).
const bundle = async (mode: 'development' | 'production'): Promise<string> => {
  const out = (await build({
    root: path.resolve(__dirname, 'fixture'),
    configFile: false,
    logLevel: 'silent',
    mode,
    plugins: [react()],
    build: { write: false, minify: false, lib: { entry: 'app.tsx', formats: ['es'] } },
    define: { 'process.env.NODE_ENV': JSON.stringify(mode) },
  })) as unknown as Array<{ output: Array<{ code?: string }> }>
  return out.flatMap((o) => o.output.map((c) => c.code ?? '')).join('\n')
}

describe('production bundle of an app', () => {
  it('has no draft loader and no builder code, and ignores the parameter', async () => {
    const prod = await bundle('production')
    expect(prod).not.toContain('designTheme')
    expect(prod).not.toContain('deflate-raw')
    expect(
      prod.match(/.{40}(addons\/theme-builder|theme-draft|@storybook).{40}/i)?.[0],
    ).toBeUndefined()
  }, 120_000)

  it('has the loader in development', async () => {
    expect(await bundle('development')).toContain('designTheme')
  }, 120_000)
})
