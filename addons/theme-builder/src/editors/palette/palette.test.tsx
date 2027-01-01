import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createDraft, getValue, setValue } from '../../draft'
import type { Draft, Mode } from '../../draft'
import {
  basePalette,
  colourOf,
  contrastRatio,
  describeContrast,
  effectivePalette,
  rate,
} from './palette'
import { PaletteEditor } from './PaletteEditor'

const fresh = () => createDraft({ id: 't', name: 'T', base: 'agrippa' })

// The palette editor builds a full MUI theme per render: allow for a busy machine.
vi.setConfig({ testTimeout: 30000 })

describe('contrast', () => {
  it('computes WCAG ratios', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 0)
    expect(contrastRatio('#777', '#fff')).toBeCloseTo(4.48, 1)
  })
  it('lays a translucent text colour over the ground', () => {
    const solid = contrastRatio('#000000', '#ffffff') as number
    expect(contrastRatio('rgba(0, 0, 0, 0.5)', '#ffffff') as number).toBeLessThan(solid)
  })
  it('is null for non-colours and rates AA', () => {
    expect(contrastRatio('nope', '#fff')).toBeNull()
    expect(contrastRatio(undefined, '#fff')).toBeNull()
    expect(rate('#000', '#fff').pass).toBe(true)
    expect(rate('#ccc', '#fff').pass).toBe(false)
    expect(describeContrast(rate('#000', '#fff'))).toMatch(/^21\.00:1 AA$/)
    expect(describeContrast(rate('#ccc', '#fff'))).toContain('fails AA')
    expect(describeContrast(rate('x', '#fff'))).toBe('n/a')
  })
})

describe('palette model', () => {
  it('builds the effective and base palettes and derives from a new main', () => {
    const base = basePalette(fresh(), 'light')
    const d = setValue(fresh(), 'light', ['mui', 'palette', 'primary', 'main'], '#ff0000')
    const eff = effectivePalette(d, 'light')
    expect(colourOf(eff, 'primary', 'main')).toBe('#ff0000')
    expect(colourOf(base, 'primary', 'main')).not.toBe('#ff0000')
    expect(colourOf(eff, 'primary', 'dark')).toBeTruthy()
    expect(colourOf(eff, 'divider')).toBeTruthy()
    expect(colourOf(eff, 'primary')).toBeUndefined()
    expect(colourOf(null, 'primary', 'main')).toBeUndefined()
  })
  it('is null for an unknown base or a draft that does not build', () => {
    expect(basePalette({ ...fresh(), base: 'nope' }, 'light')).toBeNull()
    const bad = setValue(fresh(), 'light', ['mui', 'palette', 'primary'], 5 as never)
    expect(effectivePalette({ ...bad, base: 'nope' }, 'light')).toBeNull()
  })
})

const Harness = ({ onDraft, mode = 'light' }: { onDraft?: (d: Draft) => void; mode?: Mode }) => {
  const [draft, setDraft] = React.useState(fresh())
  onDraft?.(draft)
  return <PaletteEditor draft={draft} mode={mode} edit={(e) => setDraft(e(draft))} />
}

describe('PaletteEditor', () => {
  it('shows the six intents, the plain groups and divider', () => {
    render(<Harness />)
    for (const id of [
      'primary',
      'secondary',
      'error',
      'warning',
      'info',
      'success',
      'background',
      'text',
      'action',
      'divider',
    ])
      expect(screen.getByTestId(`palette-${id}`)).toBeTruthy()
  })
  it('marks derived colours, then an override stops being derived and resets', () => {
    let last!: Draft
    render(<Harness onDraft={(d) => (last = d)} />)
    expect(screen.getByTestId('derived-primary-light')).toBeTruthy()
    fireEvent.change(screen.getAllByLabelText('light value')[0], {
      target: { value: '#112233' },
    })
    expect(getValue(last, 'light', ['mui', 'palette', 'primary', 'light'])).toBe('#112233')
    expect(screen.queryByTestId('derived-primary-light')).toBeNull()
    fireEvent.click(screen.getAllByRole('button', { name: 'Reset light' })[0])
    expect(screen.getByTestId('derived-primary-light')).toBeTruthy()
  })
  it('re-derives when main changes and shows contrast beside text pairs', () => {
    let last!: Draft
    render(<Harness onDraft={(d) => (last = d)} />)
    expect(screen.getByTestId('contrast-text.primary on background.paper').textContent).toMatch(
      /:1/,
    )
    expect(screen.getByTestId('contrast-primary.contrastText on primary.main')).toBeTruthy()
    const before = screen.getByTestId('contrast-primary.contrastText on primary.main').textContent
    fireEvent.change(screen.getAllByLabelText('Main value')[0], { target: { value: '#ffff00' } })
    expect(getValue(last, 'light', ['mui', 'palette', 'primary', 'main'])).toBe('#ffff00')
    expect(
      screen.getByTestId('contrast-primary.contrastText on primary.main').textContent,
    ).not.toBe(before)
  })
  it('falls back to the base palette when the draft does not build', () => {
    const Bad = () => {
      const [draft, setDraft] = React.useState({ ...fresh(), base: 'nope' })
      return <PaletteEditor draft={draft} mode="dark" edit={(e) => setDraft(e(draft))} />
    }
    render(<Bad />)
    expect(screen.getByTestId('palette-editor')).toBeTruthy()
    expect(screen.getByTestId('contrast-text.primary on background.paper').textContent).toBe(
      'Aa n/a',
    )
  })
})

describe('focus from a tab jump', () => {
  it('scrolls to and focuses the field the path names', () => {
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    render(
      <PaletteEditor
        draft={fresh()}
        mode="light"
        edit={() => {}}
        focus={['mui', 'palette', 'text', 'primary']}
      />,
    )
    expect(scroll).toHaveBeenCalled()
    expect(document.activeElement).toBe(screen.getByLabelText('primary value'))
  })
})
