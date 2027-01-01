import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'

const root = path.resolve(__dirname, '..')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const viteSource = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8')

// design-system-1 2.1: the entry points added for the design system.
const NEW = {
  atoms: './src/components/atoms/index.ts',
  icons: './src/components/atoms/Icons/index.ts',
  molecules: './src/components/molecules/index.ts',
  organisms: './src/components/organisms/index.ts',
  templates: './src/components/templates/index.ts',
  portal: './src/portal/index.ts',
  tracker: './src/tracker/index.ts',
  provider: './src/provider/index.ts',
  email: './src/components/templates/email/index.ts',
}

const IMPORT = /(?:from|import)\s+['"]([^'"]+)['"]/g

// Walks the relative imports from an entry and collects every bare package.
const packagesOf = (entry: string): { packages: Set<string>; files: Set<string> } => {
  const packages = new Set<string>()
  const files = new Set<string>()
  const visit = (file: string) => {
    if (files.has(file)) return
    files.add(file)
    const source = fs.readFileSync(file, 'utf8')
    for (const match of source.matchAll(IMPORT)) {
      const spec = match[1]
      if (spec.startsWith('.')) {
        const base = path.resolve(path.dirname(file), spec)
        const found = ['.ts', '.tsx', '/index.ts', '/index.tsx']
          .map((ext) => base + ext)
          .find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile())
        if (found) visit(found)
      } else {
        packages.add(spec)
      }
    }
  }
  visit(path.resolve(root, entry))
  return { packages, files }
}

describe.each(Object.entries(NEW))('entry point /%s', (name, entry) => {
  it('is in build.lib.entry', () => {
    expect(viteSource).toContain(`'${entry}'`)
  })

  it('is in exports and typesVersions', () => {
    expect(pkg.exports[`./${name}`]).toMatchObject({
      import: `./dist/${name}.es.js`,
      require: `./dist/${name}.cjs.js`,
    })
    expect(pkg.typesVersions['*'][name]).toHaveLength(1)
  })

  it('has no mjml in its import graph', () => {
    const { packages, files } = packagesOf(entry)
    expect([...packages].filter((p) => p === 'mjml' || p === 'mjml-browser')).toEqual([])
    expect([...files].filter((f) => f.endsWith('renderReactEmail.tsx'))).toEqual([])
    // Only the email template may use the mjml components.
    if (name !== 'email' && name !== 'templates') {
      expect([...packages].filter((p) => p.includes('mjml'))).toEqual([])
    }
  })
})

describe('root export', () => {
  it('stays as it is (D13)', () => {
    expect(pkg.exports['.']).toEqual({
      types: './dist/index.d.ts',
      import: './dist/index.es.js',
      require: './dist/index.cjs.js',
    })
    expect(viteSource).toContain("index: './src/index.ts'")
  })
})
