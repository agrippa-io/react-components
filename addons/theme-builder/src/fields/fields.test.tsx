import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { createDraft, getValue, setValue } from '../draft'
import type { Draft, Mode } from '../draft'
import { parseColour, toHex, toPickerValue, toRgbString } from './colour'
import { ColourField, FontStackField, NumberField, SelectField } from './fields'

const P = ['mui', 'x'] as const

const Harness = ({
  render: field,
  initial,
  onDraft,
}: {
  render: (p: any) => React.ReactElement
  initial?: Draft
  onDraft?: (d: Draft) => void
}) => {
  const [draft, setDraft] = React.useState(
    initial ?? createDraft({ id: 't', name: 'T', base: 'agrippa' }),
  )
  const [mode] = React.useState<Mode>('light')
  onDraft?.(draft)
  return field({
    draft,
    mode,
    edit: (e: (d: Draft) => Draft) => setDraft(e(draft)),
    path: P,
    label: 'X',
  })
}

const run = (field: (p: any) => React.ReactElement, initial?: Draft) => {
  let latest!: Draft
  render(<Harness render={field} initial={initial} onDraft={(d) => (latest = d)} />)
  return () => latest
}

describe('colour helpers', () => {
  it('parses hex and rgb forms', () => {
    expect(parseColour('#abc')).toEqual({ r: 170, g: 187, b: 204, a: 1 })
    expect(parseColour('#11223380')?.a).toBe(0.5)
    expect(parseColour('rgb(1, 2, 3)')).toEqual({ r: 1, g: 2, b: 3, a: 1 })
    expect(parseColour('rgba(1 2 3 / .5)')?.a).toBe(0.5)
  })
  it('refuses what is no colour', () => {
    for (const s of ['', 'red', '#12', 'rgb(300,0,0)', 'rgba(1,2,3,2)'])
      expect(parseColour(s)).toBeNull()
  })
  it('prints hex, rgb and the picker value', () => {
    expect(toHex({ r: 255, g: 0, b: 16, a: 1 })).toBe('#ff0010')
    expect(toHex({ r: 255, g: 0, b: 16, a: 0.5 })).toBe('#ff001080')
    expect(toRgbString({ r: 1, g: 2, b: 3, a: 1 })).toBe('rgb(1, 2, 3)')
    expect(toRgbString({ r: 1, g: 2, b: 3, a: 0.5 })).toBe('rgba(1, 2, 3, 0.5)')
    expect(toPickerValue('rgba(255,0,0,0.5)')).toBe('#ff0000')
    expect(toPickerValue('nope')).toBe('#000000')
  })
})

describe('ColourField', () => {
  const field = (p: any) => <ColourField {...p} base="#112233" swatches={['#ff0000']} />

  it('shows the base value, unchanged, with no reset', () => {
    run(field)
    expect((screen.getByLabelText('X value') as HTMLInputElement).value).toBe('#112233')
    expect(screen.queryByRole('button', { name: 'Reset X' })).toBeNull()
  })
  it('writes a picked colour, marks it changed and resets to the base', () => {
    const get = run(field)
    fireEvent.change(screen.getByLabelText('X picker'), { target: { value: '#00ff00' } })
    expect(getValue(get(), 'light', P)).toBe('#00ff00')
    expect(screen.getByRole('img', { name: 'X changed' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Reset X' }))
    expect(getValue(get(), 'light', P)).toBeUndefined()
    expect((screen.getByLabelText('X value') as HTMLInputElement).value).toBe('#112233')
  })
  it('keeps invalid text as typed, flagged, and writes once it parses', () => {
    const get = run(field)
    const input = screen.getByLabelText('X value') as HTMLInputElement
    fireEvent.change(input, { target: { value: '#12' } })
    expect(input.value).toBe('#12')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(getValue(get(), 'light', P)).toBeUndefined()
    fireEvent.change(input, { target: { value: 'rgb(1, 2, 3)' } })
    expect(getValue(get(), 'light', P)).toBe('rgb(1, 2, 3)')
    expect(input.getAttribute('aria-invalid')).toBe('false')
    fireEvent.change(input, { target: { value: 'zz' } })
    fireEvent.blur(input)
    expect(input.value).toBe('rgb(1, 2, 3)')
  })
  it('converts between hex and rgb and takes a swatch', () => {
    const get = run(field)
    fireEvent.click(screen.getByRole('button', { name: 'X as rgb' }))
    expect(getValue(get(), 'light', P)).toBe('rgb(17, 34, 51)')
    fireEvent.click(screen.getByRole('button', { name: 'X as hex' }))
    expect(getValue(get(), 'light', P)).toBe('#112233')
    fireEvent.click(screen.getByRole('button', { name: 'Use #ff0000 for X' }))
    expect(getValue(get(), 'light', P)).toBe('#ff0000')
  })
  it('shows no value and no conversions when the base has none', () => {
    run((p) => <ColourField {...p} />)
    expect((screen.getByLabelText('X value') as HTMLInputElement).value).toBe('')
    expect(screen.queryByRole('button', { name: 'X as hex' })).toBeNull()
  })
})

describe('link switch', () => {
  it('links a value to both modes and unlinks, keeping both', () => {
    const initial = setValue(createDraft({ id: 't', name: 'T', base: 'a' }), 'light', P, '#111111')
    const get = run((p) => <ColourField {...p} />, initial)
    fireEvent.click(screen.getByLabelText('Link X in light and dark'))
    expect(getValue(get(), 'dark', P)).toBe('#111111')
    expect(get().linked).toEqual(['mui.x'])
    fireEvent.click(screen.getByLabelText('Link X in light and dark'))
    expect(get().linked).toEqual([])
    expect(getValue(get(), 'dark', P)).toBe('#111111')
  })
  it('can be hidden', () => {
    run((p) => <ColourField {...p} noLink />)
    expect(screen.queryByLabelText('Link X in light and dark')).toBeNull()
  })
})

describe('NumberField', () => {
  const field = (p: any) => <NumberField {...p} base="16px" />
  it('reads number and unit from the base and writes a value with its unit', () => {
    const get = run(field)
    expect((screen.getByLabelText('X value') as HTMLInputElement).value).toBe('16')
    expect((screen.getByLabelText('X unit') as HTMLSelectElement).value).toBe('px')
    fireEvent.change(screen.getByLabelText('X value'), { target: { value: '20' } })
    expect(getValue(get(), 'light', P)).toBe('20px')
    fireEvent.change(screen.getByLabelText('X unit'), { target: { value: 'rem' } })
    expect(getValue(get(), 'light', P)).toBe('20rem')
    fireEvent.change(screen.getByLabelText('X unit'), { target: { value: '' } })
    expect(getValue(get(), 'light', P)).toBe(20)
  })
  it('ignores an empty number and handles a bare number base and no base', () => {
    const get = run((p) => <NumberField {...p} base={4} />)
    expect((screen.getByLabelText('X value') as HTMLInputElement).value).toBe('4')
    fireEvent.change(screen.getByLabelText('X value'), { target: { value: '' } })
    expect(getValue(get(), 'light', P)).toBeUndefined()
  })
  it('starts empty with the first unit when there is no base', () => {
    run((p) => <NumberField {...p} />)
    expect((screen.getByLabelText('X value') as HTMLInputElement).value).toBe('')
    expect((screen.getByLabelText('X unit') as HTMLSelectElement).value).toBe('px')
  })
})

describe('FontStackField and SelectField', () => {
  it('writes a font stack and offers suggestions', () => {
    const get = run((p) => <FontStackField {...p} base="Inter" suggestions={['Inter', 'Roboto']} />)
    fireEvent.change(screen.getByLabelText('X stack'), { target: { value: 'Roboto, sans-serif' } })
    expect(getValue(get(), 'light', P)).toBe('Roboto, sans-serif')
    expect(document.querySelectorAll('datalist option').length).toBe(2)
  })
  it('has no list without suggestions', () => {
    run((p) => <FontStackField {...p} />)
    expect(document.querySelector('datalist')).toBeNull()
  })
  it('selects one of its options', () => {
    const get = run((p) => <SelectField {...p} base="a" options={['a', 'b']} />)
    fireEvent.change(screen.getByLabelText('X'), { target: { value: 'b' } })
    expect(getValue(get(), 'light', P)).toBe('b')
  })
})
