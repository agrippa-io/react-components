#!/usr/bin/env node
// yarn new:component <atoms|molecules|organisms|templates> <Name> [--product generic|portal|tracker]
// Writes the component, its test, its story (titled per design-system-1 D9), its barrel and its README,
// and exports the folder from the level's index.ts. Docs: docs/adding-a-component.md.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const LEVELS = ['atoms', 'molecules', 'organisms', 'templates']
export const PRODUCTS = ['generic', 'portal', 'tracker']
const TITLES = {
  atoms: 'Atoms',
  molecules: 'Molecules',
  organisms: 'Organisms',
  templates: 'Templates',
}
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

export function parseArgs(argv) {
  const rest = []
  let product = 'generic'
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--product') product = argv[++i]
    else rest.push(argv[i])
  }
  const [level, name] = rest
  if (!LEVELS.includes(level)) throw new Error(`level must be one of ${LEVELS.join(', ')}`)
  if (!/^[A-Z][A-Za-z0-9]*$/.test(name ?? ''))
    throw new Error('Name must be PascalCase, e.g. StatusPill')
  if (!PRODUCTS.includes(product))
    throw new Error(`--product must be one of ${PRODUCTS.join(', ')}`)
  if (product !== 'generic' && (level === 'atoms' || level === 'molecules'))
    throw new Error(
      'atoms and molecules are generic: a product component starts at the organism level',
    )
  return { level, name, product }
}

export function title({ level, name, product }) {
  return level === 'atoms' || level === 'molecules'
    ? `${TITLES[level]}/${name}`
    : `${TITLES[level]}/${product[0].toUpperCase()}${product.slice(1)}/${name}`
}

export function files({ level, name, product }) {
  const withStates = level === 'organisms'
  const id = kebab(name)
  const up = product === 'generic' ? '../../../' : '../../../../'
  const component = `import React from 'react'
import Box from '@mui/material/Box'
import type { SxProps, Theme } from '@mui/material/styles'

export interface ${name}Props {
  /** Text shown to the user. */
  label?: string
  sx?: SxProps<Theme>
  className?: string
}

export function ${name}({ label = '${name}', sx, className }: ${name}Props) {
  return (
    <Box data-ui="${id}" className={className} sx={sx}>
      {label}
    </Box>
  )
}
`
  const test = `import React from 'react'
import { render, screen } from '@testing-library/react'

import { ${name} } from './${name}'

describe('${name}', () => {
  it('renders its label', () => {
    render(<${name} label="Hello" />)
    expect(screen.getByText('Hello')).toBeTruthy()
  })

  it('has a default label', () => {
    render(<${name} />)
    expect(screen.getByText('${name}')).toBeTruthy()
  })
})
`
  const story = `import type { Meta, StoryObj } from '@storybook/react-vite'

import { storyTitle } from '${up}storybook'
import { ${name} } from './${name}'

const meta: Meta<typeof ${name}> = {
  title: storyTitle('${level}', '${name}'${level === 'atoms' || level === 'molecules' ? '' : `, '${product}'`}),
  component: ${name},
}
export default meta

type Story = StoryObj<typeof ${name}>

export const Default: Story = {}
${
  withStates
    ? `
// An organism has a story for each state it can be in (D9). Give the props that put it there,
// or delete a state this one does not have.
export const Loading: Story = { args: {} }
export const Empty: Story = { args: {} }
export const Error: Story = { args: {} }
export const Denied: Story = { args: {} }
`
    : ''
}`
  const readme = `# ${name}

One sentence on what ${name} shows and where it is used. Level: ${level}${level === 'atoms' || level === 'molecules' ? '' : `, ${product}`}. Story title: \`${title({ level, name, product })}\`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| \`label\` | \`string\` | \`'${name}'\` | Text shown to the user. |
| \`sx\`, \`className\` | | | Passed through. |

Carries \`data-ui="${id}"\`.
`
  return {
    [`${name}.tsx`]: component,
    [`${name}.test.tsx`]: test,
    [`${name}.story.tsx`]: story,
    'index.ts': `export * from './${name}'\n`,
    'README.md': readme,
  }
}

export function addExport(file, line) {
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''
  if (current.split('\n').includes(line)) return
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(
    file,
    current + (current === '' || current.endsWith('\n') ? '' : '\n') + line + '\n',
  )
}

export function create(root, args) {
  const levelDir = path.join(root, 'src/components', args.level)
  const dir =
    args.product === 'generic'
      ? path.join(levelDir, args.name)
      : path.join(levelDir, args.product, args.name)
  if (fs.existsSync(dir)) throw new Error(`${path.relative(root, dir)} already exists`)
  fs.mkdirSync(dir, { recursive: true })
  for (const [file, content] of Object.entries(files(args)))
    fs.writeFileSync(path.join(dir, file), content)
  if (args.product === 'generic')
    addExport(path.join(levelDir, 'index.ts'), `export * from './${args.name}'`)
  else {
    addExport(path.join(levelDir, args.product, 'index.ts'), `export * from './${args.name}'`)
    addExport(path.join(levelDir, 'index.ts'), `export * from './${args.product}'`)
  }
  return dir
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
    const dir = create(root, parseArgs(process.argv.slice(2)))
    console.log(
      `Created ${path.relative(root, dir)}. Next: fill in the component, then yarn lint && yarn test:coverage.`,
    )
  } catch (e) {
    console.error(
      `${e.message}\nusage: yarn new:component <atoms|molecules|organisms|templates> <Name> [--product generic|portal|tracker]`,
    )
    process.exit(1)
  }
}
