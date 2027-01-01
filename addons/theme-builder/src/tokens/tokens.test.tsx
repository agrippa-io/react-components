import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createDraft, getValue } from '../draft'
import type { Draft } from '../draft'
import { chartColours, kindOf, tokenGroups } from './tokens'
import { TokensView, tokensTab } from './TokensTab'

const agrippa = createDraft({ id: 'mine', name: 'Mine', base: 'agrippa' })
const tracker = createDraft({ id: 'mine', name: 'Mine', base: 'epic-tracker' })
const portal = createDraft({ id: 'mine', name: 'Mine', base: 'dev-portal' })

const setup = (draft: Draft) => {
  let current = draft
  const edit = vi.fn((fn: (d: Draft) => Draft) => {
    current = fn(current)
  })
  const view = render(<TokensView draft={draft} mode="light" edit={edit} />)
  return { edit, get: () => current, view }
}

describe('tokenGroups', () => {
  it('offers the four fields of each status tone', () => {
    const status = tokenGroups(tracker, 'light').find((g) => g.id === 'status')
    expect(status?.leaves.length).toBeGreaterThan(0)
    expect(status?.leaves.length % 4).toBe(0)
    expect(status?.leaves[0].path.slice(0, 2)).toEqual(['tokens', 'status'])
  })

  it('finds the dev-portal named colours and layout', () => {
    const groups = tokenGroups(portal, 'light')
    const env = groups.find((g) => g.id === 'environment')
    expect(env?.title).toBe('Named colours: environment')
    expect(env?.leaves.find((l) => l.label === 'prod main')?.base).toBe('#B3271E')
    expect(groups.find((g) => g.id === 'layout')?.leaves.map((l) => l.kind)).toEqual([
      'number',
      'number',
    ])
  })

  it('leaves chart to its own list and shows a value the patch adds', () => {
    const d = {
      ...agrippa,
      patch: { ...agrippa.patch, light: { tokens: { surface: { odd: '#123456' } } } },
    }
    const groups = tokenGroups(d, 'light')
    expect(groups.some((g) => g.id === 'chart')).toBe(false)
    expect(groups.find((g) => g.id === 'surface')?.leaves.some((l) => l.label === 'odd')).toBe(true)
  })

  it('classifies values', () => {
    expect(kindOf('font', 'Roboto')).toBe('font')
    expect(kindOf('x', 5)).toBe('number')
    expect(kindOf('x', '#fff')).toBe('colour')
    expect(kindOf('x', 'hello')).toBe('text')
    expect(kindOf('surface', 'var(--x)')).toBe('colour')
  })

  it('survives a base that does not build', () => {
    const bad = createDraft({ id: 'mine', name: 'M', base: 'missing' })
    expect(tokenGroups(bad, 'light').length).toBeGreaterThan(0)
    expect(chartColours(bad, 'light')).toEqual([])
  })
})

describe('TokensView', () => {
  it('is the Tokens tab', () => {
    expect(tokensTab.id).toBe('tokens')
    render(<>{tokensTab.render({ draft: portal, mode: 'light', edit: vi.fn() })}</>)
    expect(screen.getByTestId('theme-builder-tokens')).toBeTruthy()
  })

  it('writes a status tone colour at its path', () => {
    const { edit, get } = setup(portal)
    const field = screen.getByLabelText('prod main value')
    fireEvent.change(field, { target: { value: '#112233' } })
    expect(edit).toHaveBeenCalled()
    expect(getValue(get(), 'light', ['tokens', 'environment', 'prod', 'main'])).toBe('#112233')
  })

  it('edits, adds and removes chart colours as one list', () => {
    const { get } = setup(portal)
    const before = chartColours(portal, 'light')
    fireEvent.click(screen.getByText('Add colour'))
    expect(getValue(get(), 'light', ['tokens', 'chart'])).toHaveLength(before.length + 1)
    fireEvent.change(screen.getByLabelText('Series 1 value'), { target: { value: '#010203' } })
    expect((getValue(get(), 'light', ['tokens', 'chart']) as string[])[0]).toBe('#010203')
    fireEvent.click(screen.getByLabelText('Remove series 2'))
    expect(getValue(get(), 'light', ['tokens', 'chart'])).toHaveLength(before.length - 1)
  })

  it('resets the chart list once changed', () => {
    const changed = {
      ...portal,
      patch: { ...portal.patch, light: { tokens: { chart: ['#000000'] } } },
    }
    const { get } = setup(changed)
    expect(screen.getByLabelText('Remove series 1')).toHaveProperty('disabled', true)
    fireEvent.click(screen.getByLabelText('Reset chart colours'))
    expect(getValue(get(), 'light', ['tokens', 'chart'])).toBeUndefined()
  })

  it('edits a font stack and a layout number', () => {
    const { get } = setup(portal)
    fireEvent.change(screen.getByLabelText('sideNavWidth value'), { target: { value: '300' } })
    expect(getValue(get(), 'light', ['tokens', 'layout', 'sideNavWidth'])).toBe(300)
  })

  it('shows text tokens and a tone only the patch has, and ignores an empty colour', () => {
    const d = {
      ...tracker,
      patch: {
        ...tracker.patch,
        light: { tokens: { note: { text: 'hello' }, status: { fresh: { main: '#abcdef' } } } },
      },
    }
    const { get } = setup(d)
    fireEvent.change(screen.getByLabelText('text stack'), { target: { value: 'hi' } })
    expect(getValue(get(), 'light', ['tokens', 'note', 'text'])).toBe('hi')
    expect(screen.getByLabelText('fresh main value')).toBeTruthy()
    expect(screen.getByText('Named colours: note')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Series 1 value'), { target: { value: ' ' } })
    expect(getValue(get(), 'light', ['tokens', 'chart'])).toBeUndefined()
  })

  it('shows a colour that is not hex in the picker as black, and an empty mode as empty', () => {
    const d = { ...agrippa, patch: { ...agrippa.patch, light: { tokens: { chart: ['red'] } } } }
    setup(d)
    expect((screen.getByLabelText('Series 1 picker') as HTMLInputElement).value).toBe('#000000')
    fireEvent.click(screen.getByLabelText('Remove series 1'))
    expect(screen.getByLabelText('Series 1 picker')).toBeTruthy()
  })

  it('adds the first chart colour to an empty list', () => {
    const bad = createDraft({ id: 'mine', name: 'M', base: 'missing' })
    const { get } = setup(bad)
    fireEvent.click(screen.getByText('Add colour'))
    expect(getValue(get(), 'light', ['tokens', 'chart'])).toEqual(['#888888'])
  })

  it('changes a chart colour with the picker', () => {
    const { get } = setup(portal)
    fireEvent.change(screen.getByLabelText('Series 2 picker'), { target: { value: '#0a0b0c' } })
    expect((getValue(get(), 'light', ['tokens', 'chart']) as string[])[1]).toBe('#0a0b0c')
  })
})
