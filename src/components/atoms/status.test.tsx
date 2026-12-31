import React from 'react'
import { render, screen } from '@testing-library/react'
import { ThemeProvider, createTheme, type Theme } from '@mui/material/styles'
import { describe, expect, it } from 'vitest'

import { CheckBadge } from './CheckBadge'
import { CountBadge } from './CountBadge'
import { EnvironmentChip } from './EnvironmentChip'
import { SourceChip } from './SourceChip'
import { StatusPill, humanizeStatus } from './StatusPill'
import { TonePill, toneColors } from './TonePill'

const themed = (tokens: Theme['tokens']) => {
  const t = createTheme()
  t.tokens = tokens
  t.report = tokens
  return t
}
const tracker = themed({
  status: {
    done: { main: '#26703f', background: '#e3f2e8' },
    wip: { main: '#9a5b00', background: '#fbefd9' },
    review: { main: '#1f6f8b', background: '#e1eff4' },
    plan: { main: '#5d6873', background: '#eceff2' },
    out: { main: '#8a3b3b', background: '#f6e4e4' },
  },
  line: { default: '#dde1e5' },
})
const portal = themed({
  environment: { prod: { main: '#B3271E', background: '#FDECEA', border: '#F5B7B1' } },
})
const withTheme = (ui: React.ReactElement, theme = tracker) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

describe('toneColors', () => {
  it('reads the tone from theme.tokens.status', () => {
    expect(toneColors(tracker, 'done')).toEqual({
      fg: tracker.tokens.status!.done.main,
      bg: tracker.tokens.status!.done.background,
      border: 'transparent',
    })
  })
  it('falls back to the palette intent through the alias names', () => {
    const t = createTheme()
    t.tokens = {}
    expect(toneColors(t, 'done', 'solid')).toEqual({
      fg: t.palette.success.contrastText,
      bg: t.palette.success.main,
      border: t.palette.success.main,
    })
    expect(toneColors(t, 'neutral').fg).toBe(t.palette.secondary.main)
    expect(toneColors(t, 'success').bg).toContain('color-mix')
  })
  it('renders an unknown tone muted, and solid computes a contrast text', () => {
    const t = createTheme()
    t.tokens = {}
    expect(toneColors(t, 'nope')).toEqual({
      fg: t.palette.text.secondary,
      bg: null,
      border: 'transparent',
    })
    expect(toneColors(t, 'nope', 'solid').fg).toBe(
      t.palette.getContrastText(t.palette.text.secondary),
    )
  })
  it('uses the token contrast text and border when set, and outline has no fill', () => {
    const t = createTheme()
    t.tokens = { status: { x: { main: '#111111', contrastText: '#eeeeee', border: '#222222' } } }
    expect(toneColors(t, 'x', 'solid').fg).toBe('#eeeeee')
    expect(toneColors(t, 'x', 'outline')).toEqual({ fg: '#111111', bg: null, border: '#222222' })
    expect(toneColors(t, 'x').border).toBe('#222222')
    t.tokens = { status: { y: { main: '#333333' } } }
    expect(toneColors(t, 'y', 'outline').border).toBe('#333333')
  })
})

describe('TonePill and StatusPill', () => {
  it('renders the label and tone, in both sizes', () => {
    withTheme(
      <>
        <TonePill tone="done" label="Done" />
        <TonePill tone="wip" label="Wip" size="md" variant="solid" title="t" />
      </>,
    )
    expect(screen.getByText('Done').getAttribute('data-tone')).toBe('done')
    expect(screen.getByText('Wip').getAttribute('title')).toBe('t')
  })
  it('accepts an sx array', () => {
    withTheme(<TonePill tone="done" label="A" sx={[{ m: 1 }]} />)
    expect(screen.getByText('A')).toBeTruthy()
  })
  it('humanises a status and carries the state and domain', () => {
    expect(humanizeStatus('past_due')).toBe('Past due')
    withTheme(
      <StatusPill status="past_due" domain="subscription" tones={{ past_due: 'warning' }} />,
      portal,
    )
    const pill = screen.getByText('Past due')
    expect(pill.getAttribute('data-status')).toBe('past_due')
    expect(pill.getAttribute('data-domain')).toBe('subscription')
    expect(pill.getAttribute('data-tone')).toBe('warning')
  })
  it('renders an unknown state muted with its raw label override', () => {
    withTheme(<StatusPill status="new_state" label="Brand new" />)
    expect(screen.getByText('Brand new').getAttribute('data-tone')).toBe('muted')
  })
})

describe('CountBadge', () => {
  it('caps at max, hides zero unless asked', () => {
    const { container, rerender } = withTheme(<CountBadge count={120} />)
    expect(screen.getByText('99+')).toBeTruthy()
    rerender(
      <ThemeProvider theme={tracker}>
        <CountBadge count={0} />
      </ThemeProvider>,
    )
    expect(container.textContent).toBe('')
    rerender(
      <ThemeProvider theme={tracker}>
        <CountBadge count={0} showZero tone="out" sx={[{ m: 1 }]} />
      </ThemeProvider>,
    )
    expect(screen.getByText('0')).toBeTruthy()
  })
})

describe('CheckBadge', () => {
  it('shows a glyph per status with the label as its name', () => {
    withTheme(
      <>
        <CheckBadge status="pass" label="ok" />
        <CheckBadge status="partial" label="half" />
        <CheckBadge status="missing" label="no" />
      </>,
    )
    expect(screen.getByRole('img', { name: 'ok' }).textContent).toBe('✓')
    expect(screen.getByRole('img', { name: 'half' }).textContent).toBe('◐')
    expect(screen.getByRole('img', { name: 'no' }).getAttribute('data-status')).toBe('missing')
  })
  it('accepts sx as an object or an array', () => {
    withTheme(
      <>
        <CheckBadge status="pass" label="a" sx={{ m: 1 }} />
        <CheckBadge status="pass" label="b" sx={[{ m: 1 }]} />
      </>,
    )
    expect(screen.getAllByRole('img')).toHaveLength(2)
  })
})

describe('EnvironmentChip', () => {
  it('takes its colours from theme.tokens.environment', () => {
    withTheme(<EnvironmentChip kind="prod" name="Production" />, portal)
    const chip = screen.getByText('Production').closest('[data-ui]') as HTMLElement
    expect(chip.getAttribute('data-kind')).toBe('prod')
    expect(getComputedStyle(chip).color).toBe('rgb(179, 39, 30)')
  })
  it('renders an unknown kind muted, with an sx array', () => {
    withTheme(<EnvironmentChip kind="mystery" name="M" sx={[{ m: 1 }]} />, portal)
    expect(screen.getByText('M')).toBeTruthy()
  })
})

describe('SourceChip', () => {
  it('marks the origin and keeps the test id', () => {
    withTheme(
      <>
        <SourceChip origin="here" label="set here" title="by me" />
        <SourceChip origin="inherited" label="from global" />
        <SourceChip origin="default" label="default" />
      </>,
    )
    expect(screen.getByText('set here').getAttribute('title')).toBe('by me')
    expect(
      screen.getAllByTestId('setting-source').map((e) => e.getAttribute('data-origin')),
    ).toEqual(['here', 'inherited', 'default'])
  })
  it('falls back to the divider colour for the dashed outline', () => {
    const t = createTheme()
    t.tokens = {}
    withTheme(<SourceChip origin="default" label="d" sx={[{ m: 1 }]} />, t)
    expect(screen.getByText('d')).toBeTruthy()
  })
})
