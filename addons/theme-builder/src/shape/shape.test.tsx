import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getDesignTheme } from '../../../../src/theme'
import { createDraft, getValue } from '../draft'
import type { Draft } from '../draft'
import { SHAPE_GROUPS, withShadow } from './shape'
import { shapeTab, ShapeView } from './ShapeTab'

const Harness = ({ onDraft }: { onDraft?: (d: Draft) => void }) => {
  const [draft, setDraft] = React.useState(createDraft({ id: 't', name: 'T', base: 'agrippa' }))
  onDraft?.(draft)
  return <ShapeView draft={draft} mode="light" edit={(e) => setDraft(e(draft))} />
}

describe('shape tab', () => {
  it('reads every field from the base theme', () => {
    const base = getDesignTheme('dev-portal', 'light')
    const layout = SHAPE_GROUPS.find((g) => g.title === 'Layout')!
    expect(layout.fields[0].read(base)).toBe(280)
    expect(SHAPE_GROUPS.find((g) => g.title === 'Breakpoints')!.fields[1].read(base)).toBe(600)
    expect(SHAPE_GROUPS[0].fields[0].read(base)).toBeDefined()
  })

  it('writes radius and layout as one edit each, and resets', () => {
    let last!: Draft
    render(<Harness onDraft={(d) => (last = d)} />)
    fireEvent.change(screen.getByLabelText('Border radius value'), { target: { value: '12' } })
    expect(getValue(last, 'light', ['mui', 'shape', 'borderRadius'])).toBe(12)
    fireEvent.change(screen.getByLabelText('Page padding value'), { target: { value: '24' } })
    expect(getValue(last, 'light', ['tokens', 'layout', 'pagePadding'])).toBe('24px')
    fireEvent.click(screen.getByLabelText('Reset Border radius'))
    expect(getValue(last, 'light', ['mui', 'shape', 'borderRadius'])).toBeUndefined()
  })

  it('edits one shadow by writing the whole list, and resets it', () => {
    let last!: Draft
    render(<Harness onDraft={(d) => (last = d)} />)
    expect(screen.getAllByLabelText(/^Shadow \d+$/)).toHaveLength(25)
    fireEvent.change(screen.getByLabelText('Shadow 1'), { target: { value: '0 1px 2px #000' } })
    const list = getValue(last, 'light', ['mui', 'shadows']) as string[]
    expect(list).toHaveLength(25)
    expect(list[1]).toBe('0 1px 2px #000')
    fireEvent.click(screen.getByText('Reset shadows'))
    expect(getValue(last, 'light', ['mui', 'shadows'])).toBeUndefined()
  })

  it('withShadow replaces one entry', () => {
    expect(withShadow(['a', 'b'], 1, 'c')).toEqual(['a', 'c'])
  })

  it('is the shape tab', () => {
    expect(shapeTab.id).toBe('shape')
    const draft = createDraft({ id: 't', name: 'T', base: 'agrippa' })
    render(<>{shapeTab.render({ draft, mode: 'light', edit: () => {} })}</>)
    expect(screen.getByTestId('theme-builder-shape')).toBeTruthy()
  })
})
