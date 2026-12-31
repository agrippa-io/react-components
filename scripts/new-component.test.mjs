import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { create, parseArgs, title } from './new-component.mjs'

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'newcomp-'))

describe('new:component', () => {
  it('parses and validates the arguments', () => {
    expect(parseArgs(['atoms', 'StatusPill'])).toEqual({
      level: 'atoms',
      name: 'StatusPill',
      product: 'generic',
    })
    expect(parseArgs(['organisms', 'RunList', '--product', 'portal']).product).toBe('portal')
    expect(() => parseArgs(['pages', 'X'])).toThrow(/level/)
    expect(() => parseArgs(['atoms', 'status-pill'])).toThrow(/PascalCase/)
    expect(() => parseArgs(['atoms'])).toThrow(/PascalCase/)
    expect(() => parseArgs(['organisms', 'X', '--product', 'x'])).toThrow(/product/)
    expect(() => parseArgs(['atoms', 'X', '--product', 'portal'])).toThrow(/organism/)
  })

  it('titles per D9', () => {
    expect(title({ level: 'molecules', name: 'Panel', product: 'generic' })).toBe('Molecules/Panel')
    expect(title({ level: 'templates', name: 'AppLayout', product: 'tracker' })).toBe(
      'Templates/Tracker/AppLayout',
    )
  })

  it('writes the five files and the barrel export for a generic atom', () => {
    const root = tmp()
    const dir = create(root, parseArgs(['atoms', 'StatusPill']))
    expect(fs.readdirSync(dir).sort()).toEqual([
      'README.md',
      'StatusPill.story.tsx',
      'StatusPill.test.tsx',
      'StatusPill.tsx',
      'index.ts',
    ])
    const index = path.join(root, 'src/components/atoms/index.ts')
    expect(fs.readFileSync(index, 'utf8')).toBe("export * from './StatusPill'\n")
    expect(fs.readFileSync(path.join(dir, 'StatusPill.story.tsx'), 'utf8')).toContain(
      "storyTitle('atoms', 'StatusPill')",
    )
    expect(fs.readFileSync(path.join(dir, 'StatusPill.story.tsx'), 'utf8')).toContain(
      "from '../../../storybook'",
    )
    expect(() => create(root, parseArgs(['atoms', 'StatusPill']))).toThrow(/already exists/)
    create(root, parseArgs(['atoms', 'Badge']))
    expect(fs.readFileSync(index, 'utf8')).toBe(
      "export * from './StatusPill'\nexport * from './Badge'\n",
    )
  })

  it('gives an organism its state stories and a product folder with its own barrel', () => {
    const root = tmp()
    fs.mkdirSync(path.join(root, 'src/components/organisms'), { recursive: true })
    fs.writeFileSync(path.join(root, 'src/components/organisms/index.ts'), 'export * from "./A"')
    const dir = create(root, parseArgs(['organisms', 'RunList', '--product', 'portal']))
    expect(dir).toBe(path.join(root, 'src/components/organisms/portal/RunList'))
    expect(fs.readFileSync(path.join(dir, 'RunList.story.tsx'), 'utf8')).toMatch(
      /export const Denied/,
    )
    expect(fs.readFileSync(path.join(dir, 'RunList.story.tsx'), 'utf8')).toContain(
      "from '../../../../storybook'",
    )
    expect(
      fs.readFileSync(path.join(root, 'src/components/organisms/portal/index.ts'), 'utf8'),
    ).toBe("export * from './RunList'\n")
    expect(fs.readFileSync(path.join(root, 'src/components/organisms/index.ts'), 'utf8')).toBe(
      'export * from "./A"\nexport * from \'./portal\'\n',
    )
    create(root, parseArgs(['organisms', 'Other', '--product', 'portal']))
    expect(
      fs
        .readFileSync(path.join(root, 'src/components/organisms/index.ts'), 'utf8')
        .match(/portal/g),
    ).toHaveLength(1)
  })
})
