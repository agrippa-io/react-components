import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { createDraft, createHistory, commit, getValue, setValue } from '../draft'
import type { Draft } from '../draft'
import { COMPONENTS, findComponent } from './propTable'
import { completionsFor, parseSlotJson } from './slotJson'
import { ComponentsView, componentsTab } from './ComponentsTab'

describe('prop table', () => {
  it('covers the components the apps use', () => {
    const keys = COMPONENTS.map((c) => c.key)
    for (const k of [
      'MuiButton',
      'MuiChip',
      'MuiPaper',
      'MuiAppBar',
      'MuiTextField',
      'MuiTable',
      'MuiTableCell',
      'MuiTabs',
      'MuiAlert',
      'MuiDialog',
      'MuiDrawer',
      'MuiTooltip',
    ])
      expect(keys).toContain(k)
    expect(findComponent('MuiNope')).toBeUndefined()
  })
})

describe('parseSlotJson', () => {
  it('accepts valid overrides and variants', () => {
    expect(parseSlotJson('{"root":{"color":"red"}}', 'styleOverrides', 'MuiButton').ok).toBe(true)
    expect(
      parseSlotJson('[{"props":{"variant":"x"},"style":{}}]', 'variants', 'MuiButton').ok,
    ).toBe(true)
  })
  it('names problems by path', () => {
    const r = (t: string, f: 'styleOverrides' | 'variants', c = 'MuiButton') => {
      const x = parseSlotJson(t, f, c)
      return x.ok ? [] : x.issues.map((i) => i.path)
    }
    expect(r('{', 'styleOverrides')).toEqual(['(root)'])
    expect(r('[]', 'styleOverrides')).toEqual(['(root)'])
    expect(r('{"bogus":{}}', 'styleOverrides')).toEqual(['bogus'])
    expect(r('{"root":1}', 'styleOverrides')).toEqual(['root'])
    expect(r('{"root":{}}', 'styleOverrides', 'MuiUnknown')).toEqual([])
    expect(r('{}', 'variants')).toEqual(['(root)'])
    expect(r('[1]', 'variants')).toEqual(['0.props', '0.style'])
  })
  it('lists palette and spacing completions', () => {
    const c = completionsFor({
      palette: { mode: 'light', primary: { main: '#123456' } },
      spacing: (n) => `${n * 8}px`,
    })
    expect(c).toContainEqual({ value: '#123456', reference: 'palette.primary.main' })
    expect(c).toContainEqual({ value: '16px', reference: 'spacing(2)' })
    expect(c.some((x) => x.reference === 'palette.mode')).toBe(false)
    expect(completionsFor({})).toEqual([])
  })
})

const Harness = () => {
  const [h, setH] = React.useState(
    createHistory(createDraft({ id: 't', name: 'T', base: 'agrippa' })),
  )
  latest = h.present
  return <ComponentsView draft={h.present} mode="light" edit={(e) => setH((x) => commit(x, e))} />
}
let latest: Draft

const light = (path: string[]) => getValue(latest, 'light', ['mui', 'components', ...path])

describe('ComponentsView', () => {
  it('writes default props from controls', () => {
    render(<Harness />)
    fireEvent.change(screen.getByLabelText('variant'), { target: { value: 'outlined' } })
    expect(light(['MuiButton', 'defaultProps', 'variant'])).toBe('outlined')
    fireEvent.click(screen.getByLabelText('disableElevation'))
    expect(light(['MuiButton', 'defaultProps', 'disableElevation'])).toBe(true)
    fireEvent.change(screen.getByLabelText('variant'), { target: { value: '' } })
    expect(light(['MuiButton', 'defaultProps', 'variant'])).toBeUndefined()
  })
  it('writes number and text controls', () => {
    render(<Harness />)
    fireEvent.change(screen.getByLabelText('Component'), { target: { value: 'MuiPaper' } })
    fireEvent.change(screen.getByLabelText('elevation'), { target: { value: '3' } })
    expect(light(['MuiPaper', 'defaultProps', 'elevation'])).toBe(3)
    fireEvent.change(screen.getByLabelText('Component'), { target: { value: 'MuiLink' } })
    fireEvent.change(screen.getByLabelText('variant'), { target: { value: 'body2' } })
    expect(light(['MuiLink', 'defaultProps', 'variant'])).toBe('body2')
  })
  it('applies valid style JSON, shows errors, and clears on empty', () => {
    render(<Harness />)
    const area = screen.getByLabelText('MuiButton styleOverrides')
    fireEvent.change(area, { target: { value: '{"root":{"color":"red"}}' } })
    expect(light(['MuiButton', 'styleOverrides'])).toEqual({ root: { color: 'red' } })
    fireEvent.change(area, { target: { value: '{"nope":{}}' } })
    expect(screen.getByRole('alert').textContent).toContain('nope')
    expect(light(['MuiButton', 'styleOverrides'])).toEqual({ root: { color: 'red' } })
    fireEvent.change(area, { target: { value: '{}' } })
    expect(light(['MuiButton', 'styleOverrides'])).toBeUndefined()
    fireEvent.change(screen.getByLabelText('MuiButton variants'), {
      target: { value: '[{"props":{"size":"small"},"style":{"margin":1}}]' },
    })
    expect(light(['MuiButton', 'variants'])).toHaveLength(1)
    fireEvent.change(screen.getByLabelText('MuiButton variants'), { target: { value: '[]' } })
    expect(light(['MuiButton', 'variants'])).toBeUndefined()
  })
  it('inserts a theme value', () => {
    render(<Harness />)
    const area = screen.getByLabelText('MuiButton styleOverrides') as HTMLTextAreaElement
    fireEvent.change(area, { target: { value: '{"root":{"color":}}' } })
    area.setSelectionRange(17, 17)
    fireEvent.click(screen.getAllByLabelText(/^Insert palette\.primary\.main$/)[0])
    expect(light(['MuiButton', 'styleOverrides', 'root', 'color'])).toMatch(/^#/)
  })
  it('inserts a theme reference', () => {
    render(<Harness />)
    const area = screen.getByLabelText('MuiButton styleOverrides') as HTMLTextAreaElement
    fireEvent.change(area, { target: { value: '{"root":{"color":}}' } })
    area.setSelectionRange(17, 17)
    fireEvent.click(screen.getAllByLabelText('Insert reference palette.primary.main')[0])
    expect(light(['MuiButton', 'styleOverrides', 'root', 'color'])).toBe('{palette.primary.main}')
  })
  it('shows a value changed elsewhere (undo) and survives an unknown base', () => {
    const d0 = createDraft({ id: 't', name: 'T', base: 'agrippa' })
    const { rerender } = render(<ComponentsView draft={d0} mode="light" edit={() => {}} />)
    const d1 = setValue(d0, 'light', ['mui', 'components', 'MuiButton', 'styleOverrides'], {
      root: { color: 'red' },
    })
    rerender(<ComponentsView draft={d1} mode="light" edit={() => {}} />)
    expect(
      (screen.getByLabelText('MuiButton styleOverrides') as HTMLTextAreaElement).value,
    ).toContain('red')
    rerender(
      <ComponentsView draft={{ ...d1, base: 'no-such-theme' }} mode="light" edit={() => {}} />,
    )
    expect(screen.getByTestId('theme-builder-components')).toBeTruthy()
  })
  it('is a panel tab', () => {
    const d = createDraft({ id: 't', name: 'T', base: 'agrippa' })
    render(<>{componentsTab.render({ draft: d, mode: 'light', edit: () => {} })}</>)
    expect(screen.getByLabelText('Component')).toBeTruthy()
  })
})
