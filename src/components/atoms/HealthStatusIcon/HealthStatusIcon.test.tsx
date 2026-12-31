import React from 'react'
import { render, screen } from '@testing-library/react'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import { describe, expect, it } from 'vitest'
import { HealthStatusIcon } from './HealthStatusIcon'

const withTokens = (health?: Record<string, string>) => {
  const theme = createTheme()
  return Object.assign(theme, { tokens: health ? { health } : {}, report: {} })
}

const show = (ui: React.ReactElement, health?: Record<string, string>) =>
  render(<ThemeProvider theme={withTokens(health)}>{ui}</ThemeProvider>)

describe('HealthStatusIcon', () => {
  it('is inactive without a status', () => {
    show(<HealthStatusIcon />)
    const el = screen.getByRole('img', { name: 'Override not active' })
    expect(el.getAttribute('data-status')).toBe('inactive')
  })

  it('reads the colour from theme.tokens.health', () => {
    show(<HealthStatusIcon status="healthy" />, { healthy: 'rgb(1, 2, 3)' })
    expect(getComputedStyle(screen.getByRole('img')).backgroundColor).toBe('rgb(1, 2, 3)')
  })

  it.each(['healthy', 'unstable', 'unavailable', 'inactive'] as const)(
    'falls back to the palette for %s',
    (status) => {
      show(<HealthStatusIcon status={status} />)
      expect(getComputedStyle(screen.getByRole('img')).backgroundColor).not.toBe('')
    },
  )

  it('takes its own labels and sx', () => {
    show(<HealthStatusIcon status="unstable" labels={{ unstable: 'Flaky' }} sx={{ m: 1 }} />)
    expect(screen.getByRole('img', { name: 'Flaky' })).toBeTruthy()
  })

  it('takes an sx array', () => {
    show(<HealthStatusIcon status="healthy" sx={[{ m: 1 }]} />)
    expect(screen.getByRole('img', { name: 'Healthy' })).toBeTruthy()
  })
})
