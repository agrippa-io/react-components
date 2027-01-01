import React from 'react'
import { fireEvent, render as plainRender, screen } from '@testing-library/react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { describe, expect, it, vi } from 'vitest'

import type { SettingEntryItem } from '../../types/groupC'
import { SettingRow } from './SettingRow'

vi.mock('../../../components/molecules/InlineMarkdown', () => ({
  InlineMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}))

const theme = createTheme()
theme.tokens = {
  status: {
    review: { main: '#1f6f8b', background: '#e1eff4' },
    plan: { main: '#5d6873', background: '#eceff2' },
  },
  line: { default: '#dde1e5' },
  font: { mono: 'monospace' },
}
const render = (ui: React.ReactElement) => {
  const view = plainRender(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)
  return {
    ...view,
    rerender: (next: React.ReactElement) =>
      view.rerender(<ThemeProvider theme={theme}>{next}</ThemeProvider>),
  }
}

const entry = (over: Partial<SettingEntryItem> = {}): SettingEntryItem => ({
  key: 'autoRebase',
  value: true,
  default: false,
  source: 'epic',
  description: 'Rebase by itself',
  scopes: ['global', 'epic'],
  settable: true,
  stored: { updatedBy: 'a@b.c', updatedAt: '2027-01-01T10:00:00Z' },
  ...over,
})
const view = { scope: 'epic' as const, epicKey: 'e1', sliceKey: null }
const props = { view, onSet: vi.fn(), onUnset: vi.fn() }

describe('SettingRow', () => {
  it('flips a switch and resets an override', () => {
    const onSet = vi.fn()
    const onUnset = vi.fn()
    render(<SettingRow entry={entry()} view={view} onSet={onSet} onUnset={onUnset} className="x" />)
    fireEvent.click(screen.getByRole('checkbox', { name: 'autoRebase' }))
    expect(onSet).toHaveBeenCalledWith('autoRebase', false)
    fireEvent.click(screen.getByRole('button', { name: 'Reset autoRebase' }))
    expect(onUnset).toHaveBeenCalledWith('autoRebase')
    expect(screen.getByText('set here')).toBeTruthy()
    expect(screen.getByText('Default off')).toBeTruthy()
    expect(screen.getByText('Rebase by itself')).toBeTruthy()
  })

  it('picks a select option', () => {
    const onSet = vi.fn()
    render(
      <SettingRow
        {...props}
        onSet={onSet}
        entry={entry({
          key: 'mergeMethod',
          value: 'auto',
          default: 'auto',
          source: 'default',
          stored: null,
        })}
      />,
    )
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'squash' } })
    expect(onSet).toHaveBeenCalledWith('mergeMethod', 'squash')
    expect(screen.queryByText(/^Default/)).toBeNull()
    expect(screen.queryByRole('button', { name: /Reset/ })).toBeNull()
  })

  it('ticks a person-only category and shows the fixed ones locked', () => {
    const onSet = vi.fn()
    render(
      <SettingRow
        {...props}
        onSet={onSet}
        entry={entry({ key: 'personOnly', value: [], default: [] })}
      />,
    )
    fireEvent.click(screen.getByRole('checkbox', { name: 'Release' }))
    expect(onSet).toHaveBeenCalledWith('personOnly', expect.arrayContaining(['release']))
    expect((screen.getByRole('checkbox', { name: 'Spending' }) as HTMLInputElement).disabled).toBe(
      true,
    )
    expect(
      screen.getByTitle('Spending always needs a person (spending money or paid provider usage)'),
    ).toBeTruthy()
    expect(screen.getByTitle('a credential, secret, key or account')).toBeTruthy()
  })

  it('commits a typed value on Enter and on blur, rejects a bad one, and Escape puts it back', () => {
    const onSet = vi.fn()
    render(
      <SettingRow
        {...props}
        onSet={onSet}
        entry={entry({ key: 'maxParallelSessions', value: 2, default: 2 })}
      />,
    )
    const field = screen.getByRole('textbox') as HTMLInputElement
    fireEvent.change(field, { target: { value: '3' } })
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onSet).toHaveBeenLastCalledWith('maxParallelSessions', 3)
    fireEvent.change(field, { target: { value: '99' } })
    fireEvent.blur(field)
    expect(screen.getByText('At most 64')).toBeTruthy()
    fireEvent.keyDown(field, { key: 'Escape' })
    expect(field.value).toBe('2')
    expect(screen.queryByText('At most 64')).toBeNull()
    fireEvent.change(field, { target: { value: '5' } })
    fireEvent.blur(field)
    expect(onSet).toHaveBeenLastCalledWith('maxParallelSessions', 5)
    fireEvent.change(field, { target: { value: '2' } })
    fireEvent.keyDown(field, { key: 'a' })
    fireEvent.blur(field)
    expect(onSet).toHaveBeenCalledTimes(2)
  })

  it('shows a null placeholder for a nullable field', () => {
    render(
      <SettingRow
        {...props}
        entry={entry({ key: 'sessionBudgetUsd', value: null, default: null })}
      />,
    )
    expect((screen.getByRole('textbox') as HTMLInputElement).placeholder).toBe('no limit')
  })

  it('shows the ceiling, the clamp and a plan-limit notice', () => {
    const { rerender } = render(
      <SettingRow
        {...props}
        entry={entry({
          key: 'maxParallelSessions',
          value: 4,
          default: 2,
          ceiling: { max: 4 },
          clamped: { from: 9 },
          refusal: {
            limit: 'sessions',
            max: 4,
            current: 6,
            currentPlan: 'Free',
            liftedBy: { name: 'Team' },
          },
        })}
      />,
    )
    expect(screen.getByTestId('setting-ceiling').textContent).toContain('at most 4')
    expect(screen.getByTestId('setting-clamped').textContent).toContain('9 is set, 4 applies')
    expect(screen.getByTestId('plan-limit').textContent).toContain(
      'Your Free plan allows 4 sessions (6 used).',
    )
    expect(screen.getByTestId('plan-limit').textContent).toContain('Team lifts this limit.')
    rerender(
      <SettingRow
        {...props}
        entry={entry({
          refusal: { limit: 'sessions', max: 4, currentPlan: 'Max', liftedBy: null },
        })}
      />,
    )
    expect(screen.getByTestId('plan-limit').textContent).toContain('highest plan')
    expect(screen.getByTestId('plan-limit').textContent).not.toContain('used')
  })

  it('is read-only when not settable, pointing at the tracker-wide settings', () => {
    render(
      <SettingRow
        {...props}
        globalSettingsHref="/settings"
        entry={entry({ settable: false, scopes: ['global'] })}
      />,
    )
    expect(screen.getByText(/Set at global scope only/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Settings' }).getAttribute('href')).toBe('/settings')
    expect((screen.getByRole('checkbox') as HTMLInputElement).disabled).toBe(true)
    expect(screen.queryByRole('button', { name: /Reset/ })).toBeNull()
  })

  it('omits the link at global scope or without a target', () => {
    const { rerender } = render(
      <SettingRow
        {...props}
        view={{ scope: 'global', epicKey: null, sliceKey: null }}
        globalSettingsHref="/settings"
        entry={entry({ settable: false, scopes: ['global'], source: 'global' })}
      />,
    )
    expect(screen.queryByRole('link')).toBeNull()
    rerender(<SettingRow {...props} entry={entry({ settable: false, scopes: ['epic'] })} />)
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('is off when disabled or pending, uses a label and marks an inherited source', () => {
    const { rerender } = render(
      <SettingRow {...props} disabled label="Auto rebase" entry={entry({ source: 'global' })} />,
    )
    expect((screen.getByRole('checkbox') as HTMLInputElement).disabled).toBe(true)
    expect(
      (screen.getByRole('button', { name: 'Reset autoRebase' }) as HTMLButtonElement).disabled,
    ).toBe(true)
    expect(screen.getByText('Auto rebase')).toBeTruthy()
    expect(screen.getByText('from global')).toBeTruthy()
    rerender(<SettingRow {...props} pending entry={entry({ stored: null, source: 'global' })} />)
    expect((screen.getByRole('checkbox') as HTMLInputElement).disabled).toBe(true)
  })

  it('titles the chip with who set it, or plainly when not known', () => {
    const { rerender } = render(<SettingRow {...props} entry={entry()} />)
    expect(screen.getByText('set here').title).toMatch(/^Set here by a@b\.c, /)
    rerender(<SettingRow {...props} entry={entry({ stored: null })} />)
    expect(screen.getByText('set here').title).toBe('Set here')
    rerender(<SettingRow {...props} entry={entry({ source: 'global' })} />)
    expect(screen.getByText('from global').title).toBe('Inherited from global')
    rerender(<SettingRow {...props} entry={entry({ source: 'default', stored: null })} />)
    expect(screen.getByText('default').title).toBe('The registry default: nothing sets it')
  })

  it('edits a text and a duration field', () => {
    const onSet = vi.fn()
    const { rerender } = render(
      <SettingRow
        {...props}
        onSet={onSet}
        entry={entry({ key: 'label', value: 'a', default: 'a' })}
      />,
    )
    const text = screen.getByRole('textbox') as HTMLInputElement
    expect(text.placeholder).toBe('')
    fireEvent.change(text, { target: { value: 'b' } })
    fireEvent.blur(text)
    expect(onSet).toHaveBeenLastCalledWith('label', 'b')
    rerender(
      <SettingRow
        {...props}
        onSet={onSet}
        entry={entry({ key: 'inputTimeout', value: 5400, default: null })}
      />,
    )
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('1h30m')
    expect((screen.getByRole('textbox') as HTMLInputElement).placeholder).toBe('never')
  })

  it('falls back to the palette when the theme has no tokens', () => {
    const bare = createTheme()
    bare.tokens = {}
    plainRender(
      <ThemeProvider theme={bare}>
        <SettingRow
          {...props}
          entry={entry({ key: 'maxParallelSessions', value: 4, default: 2, clamped: { from: 9 } })}
        />
      </ThemeProvider>,
    )
    expect(screen.getByTestId('setting-clamped')).toBeTruthy()
  })
})
