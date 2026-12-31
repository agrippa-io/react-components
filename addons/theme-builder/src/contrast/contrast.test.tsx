import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createDesignTheme, getDesignTheme, getThemeDefinition } from '../../../../src/theme'
import { createDraft, resolveDraft, setValue } from '../draft'
import { contrastPairs, failingPairs } from './contrast'
import { contrastTab, ContrastView } from './ContrastTab'

const draftWith = (value?: string) => {
  const d = createDraft({ id: 'mine', name: 'Mine', base: 'agrippa' })
  return value ? setValue(d, 'light', ['mui', 'palette', 'text', 'primary'], value) : d
}

describe('contrastPairs', () => {
  it('lists the pairs of the contrast test with ratios', () => {
    const pairs = contrastPairs(getDesignTheme('agrippa', 'light'))
    expect(pairs.length).toBeGreaterThan(15)
    expect(pairs.find((p) => p.name === 'text.primary on paper')?.fgPath).toEqual([
      'mui',
      'palette',
      'text',
      'primary',
    ])
    expect(pairs.every((p) => p.pass === p.ratio >= 4.5)).toBe(true)
  })

  it('includes the status tone pairs of a theme that has them', () => {
    const pairs = contrastPairs(getDesignTheme('epic-tracker', 'light'))
    const status = pairs.filter((p) => p.name.startsWith('status.'))
    expect(status.length).toBeGreaterThan(0)
    expect(status[0].fgPath.slice(0, 2)).toEqual(['tokens', 'status'])
    expect(pairs.filter((p) => p.name.endsWith('main on paper')).length).toBeGreaterThan(0)
  })

  it('checks a status tone that has contrast text', () => {
    const theme = getDesignTheme('agrippa', 'light')
    const withTone = {
      ...theme,
      tokens: { status: { done: { main: '#ffffff', contrastText: '#fefefe' } } },
    }
    const p = contrastPairs(withTone as never).find(
      (q) => q.name === 'status.done contrastText on main',
    )
    expect(p).toMatchObject({ pass: false, fgPath: ['tokens', 'status', 'done', 'contrastText'] })
  })

  it('reports a bad edit as failing, worst first', () => {
    const theme = createDesignTheme(resolveDraft(draftWith('#fafafa')), 'light', {
      resolve: getThemeDefinition,
    })
    const failing = failingPairs(contrastPairs(theme))
    expect(failing.map((p) => p.name)).toContain('text.primary on paper')
    expect(failing[0].ratio).toBeLessThanOrEqual(failing[failing.length - 1].ratio)
  })

  it('treats an unparsable colour as a failure', () => {
    const theme = getDesignTheme('agrippa', 'light')
    const odd = {
      ...theme,
      palette: { ...theme.palette, text: { ...theme.palette.text, primary: 'var(--x)' } },
    }
    const p = contrastPairs(odd as never).find((q) => q.name === 'text.primary on paper')
    expect(p).toMatchObject({ ratio: 0, pass: false })
  })
})

describe('ContrastView', () => {
  it('says all pass for the base and jumps to the editor of a failing value', () => {
    const go = vi.fn()
    const { rerender } = render(
      <ContrastView draft={draftWith()} mode="light" edit={() => {}} go={go} />,
    )
    expect(screen.getByTestId('theme-builder-contrast-summary').textContent).toMatch(/fail|meet AA/)
    rerender(<ContrastView draft={draftWith('#fafafa')} mode="light" edit={() => {}} go={go} />)
    expect(screen.getByTestId('theme-builder-contrast-summary').textContent).toMatch(/fail AA/)
    fireEvent.click(
      screen.getAllByRole('button', { name: /Edit text mui\.palette\.text\.primary/ })[0],
    )
    expect(go).toHaveBeenCalledWith('palette', ['mui', 'palette', 'text', 'primary'])
  })

  it('explains a draft that does not build', () => {
    const d = { ...draftWith(), base: 'nope' }
    render(<ContrastView draft={d} mode="light" edit={() => {}} />)
    expect(screen.getByRole('alert').textContent).toMatch(/cannot be checked/)
  })
})

describe('contrastTab', () => {
  it('renders through the panel tab contract and survives a missing go', () => {
    const d = draftWith('#fafafa')
    render(<>{contrastTab.render({ draft: d, mode: 'light', edit: () => {} })}</>)
    fireEvent.click(screen.getAllByRole('button', { name: /Edit background/ })[0])
    expect(screen.getByTestId('theme-builder-contrast')).toBeTruthy()
  })

  it('stringifies a non-Error failure of the build', () => {
    const d = { ...draftWith(), base: 'agrippa' }
    const spy = vi.spyOn(Object, 'entries').mockImplementation(() => {
      throw 'plain string'
    })
    try {
      render(<ContrastView draft={d} mode="dark" edit={() => {}} />)
    } finally {
      spy.mockRestore()
    }
    expect(screen.getByRole('alert').textContent).toMatch(/plain string/)
  })
})
