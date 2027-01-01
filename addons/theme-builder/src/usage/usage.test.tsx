import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { UsedBy, componentName, themeKey, usedBy } from './usage'
import type { TokenUsage } from './usage'

const data: TokenUsage = {
  usage: {
    'palette.primary.main': ['src/a/Button.tsx', 'src/b/Chip.tsx'],
    'tokens.status': ['src/c/Pill.tsx'],
    'palette.primary.main.x': ['src/d/Deep.ts'],
  },
  dynamic: ['src/e/Dyn.tsx'],
  literals: {},
}

describe('usedBy', () => {
  it('maps a draft path to a theme key', () => {
    expect(themeKey(['mui', 'palette', 'primary', 'main'])).toBe('palette.primary.main')
    expect(themeKey(['tokens', 'status', 'ok'])).toBe('tokens.status.ok')
  })

  it('lists exact, parent and child reads', () => {
    expect(usedBy(data, ['mui', 'palette', 'primary', 'main'])).toEqual([
      'src/a/Button.tsx',
      'src/b/Chip.tsx',
      'src/d/Deep.ts',
    ])
    expect(usedBy(data, ['tokens', 'status', 'ok'])).toEqual(['src/c/Pill.tsx'])
    expect(usedBy(data, ['mui', 'palette', 'secondary', 'main'])).toEqual([])
  })

  it('names a component from its file', () => {
    expect(componentName('src/a/Button.tsx')).toBe('Button')
    expect(componentName('tone.ts')).toBe('tone')
  })
})

describe('UsedBy', () => {
  it('shows the components that read the value', () => {
    render(<UsedBy path={['mui', 'palette', 'primary', 'main']} data={data} />)
    expect(screen.getByText('Used by (3)')).toBeTruthy()
    expect(screen.getByText('Button')).toBeTruthy()
    expect(screen.getByText(/1 files read the theme by a computed path/)).toBeTruthy()
  })

  it('says so when nothing reads it, and omits the dynamic note when there is none', () => {
    render(
      <UsedBy
        path={['mui', 'palette', 'info', 'main']}
        data={{ usage: {}, dynamic: [], literals: {} }}
      />,
    )
    expect(screen.getByText('Used by (0)')).toBeTruthy()
    expect(screen.getByText(/No component reads palette.info.main/)).toBeTruthy()
    expect(screen.queryByText(/computed path/)).toBeNull()
  })

  it('uses the generated map by default', () => {
    render(<UsedBy path={['mui', 'palette', 'primary', 'main']} />)
    expect(screen.getByTestId('used-by-palette.primary.main')).toBeTruthy()
  })
})
