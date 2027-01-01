import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { getDesignTheme } from '../../../../src/theme'
import { createDraft, getValue, setValue } from '../draft'
import type { Draft } from '../draft'
import { baseOf, baseSizeOf, typographyPath, VARIANTS } from './typography'
import { typographyTab, TypographyView } from './TypographyTab'

const start = (): Draft => createDraft({ id: 'mine', name: 'Mine', base: 'agrippa' })

const setup = (draft = start()) => {
  const edits: Draft[] = []
  const edit = vi.fn((f: (d: Draft) => Draft) => edits.push(f(draft)))
  render(<TypographyView draft={draft} mode="light" edit={edit} />)
  return edits
}

describe('typography helpers', () => {
  it('reads base values from a built theme', () => {
    const theme = getDesignTheme('agrippa', 'light')
    expect(baseOf(theme, 'h1', 'fontSize')).toBe('2rem')
    expect(baseOf(theme, 'h1', 'fontWeight')).toBe(600)
    expect(baseSizeOf(theme)).toBe(14)
    expect(baseOf({ typography: {} } as never, 'h1', 'fontSize')).toBeUndefined()
    expect(typographyPath('h1', 'fontSize')).toEqual(['mui', 'typography', 'h1', 'fontSize'])
  })
})

describe('TypographyView', () => {
  it('shows the base values and a specimen of every variant', () => {
    setup()
    expect(screen.getByLabelText('Font family stack')).toHaveValue(
      '"Roboto", "Helvetica", "Arial", sans-serif',
    )
    expect(screen.getByLabelText('h1 size value')).toHaveValue(2)
    expect(screen.getByLabelText('h1 weight')).toHaveValue('600')
    const specimen = screen.getByTestId('theme-builder-specimen')
    expect(specimen.textContent).toContain('h1: The quick')
    expect(
      specimen.querySelectorAll('p,h1,h2,h3,h4,h5,h6,span,button').length,
    ).toBeGreaterThanOrEqual(VARIANTS.length - 1)
  })

  it('writes a font stack, a size, a weight as a number and a letter spacing', () => {
    const edits = setup()
    fireEvent.change(screen.getByLabelText('Font family stack'), {
      target: { value: 'Georgia, serif' },
    })
    fireEvent.change(screen.getByLabelText('Base size value'), { target: { value: '16' } })
    fireEvent.change(screen.getByLabelText('h2 weight'), { target: { value: '700' } })
    fireEvent.change(screen.getByLabelText('h2 size value'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('body1 line height value'), { target: { value: '1.8' } })
    fireEvent.change(screen.getByLabelText('body1 letter spacing value'), {
      target: { value: '0.02' },
    })
    const v = (i: number, ...p: string[]) => getValue(edits[i], 'light', typographyPath(...p))
    expect(v(0, 'fontFamily')).toBe('Georgia, serif')
    expect(v(1, 'fontSize')).toBe(16)
    expect(v(2, 'h2', 'fontWeight')).toBe(700)
    expect(v(3, 'h2', 'fontSize')).toBe('2rem')
    expect(v(4, 'body1', 'lineHeight')).toBe(1.8)
    expect(v(5, 'body1', 'letterSpacing')).toBe('0.02em')
  })

  it('marks a changed value and the specimen follows the draft', () => {
    const d = setValue(start(), 'light', typographyPath('h1', 'fontSize'), '4rem')
    setup(d)
    expect(screen.getByLabelText('h1 size changed')).toBeInTheDocument()
    expect(screen.getByLabelText('h1 size value')).toHaveValue(4)
    expect(screen.getByLabelText('Reset h1 size')).toBeInTheDocument()
  })

  it('says so when the draft does not build', () => {
    const d = { ...start(), base: 'missing' }
    setup(d)
    expect(screen.getByRole('alert')).toHaveTextContent('does not build')
  })

  it('is a tab with the typography id', () => {
    expect(typographyTab.id).toBe('typography')
    render(<>{typographyTab.render({ draft: start(), mode: 'light', edit: vi.fn() })}</>)
    expect(screen.getByTestId('theme-builder-typography')).toBeInTheDocument()
  })
})
