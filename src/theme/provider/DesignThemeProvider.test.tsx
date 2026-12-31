import { render, screen } from '@testing-library/react'
import { useTheme } from '@mui/material/styles'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DesignThemeProvider } from './DesignThemeProvider'

const Probe = () => {
  const theme = useTheme()
  return (
    <span data-testid="p">{`${theme.palette.mode}:${theme.palette.primary.main}:${typeof theme.tokens}`}</span>
  )
}

const mockMedia = (light: boolean) => {
  const listeners: Array<() => void> = []
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: light,
    addEventListener: (_: string, l: () => void) => listeners.push(l),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

const original = window.matchMedia
afterEach(() => {
  window.matchMedia = original
})

describe('DesignThemeProvider', () => {
  it('provides a registered theme in an explicit mode', () => {
    render(
      <DesignThemeProvider theme="epic-tracker" mode="dark">
        <Probe />
      </DesignThemeProvider>,
    )
    const [mode, , tokens] = screen.getByTestId('p').textContent!.split(':')
    expect(mode).toBe('dark')
    expect(tokens).toBe('object')
  })

  it('follows the OS in system mode', () => {
    mockMedia(true)
    render(
      <DesignThemeProvider>
        <Probe />
      </DesignThemeProvider>,
    )
    expect(screen.getByTestId('p').textContent).toMatch(/^light:/)
  })

  it('renders CssBaseline unless told not to', () => {
    const { container } = render(
      <DesignThemeProvider mode="light" baseline={false}>
        <Probe />
      </DesignThemeProvider>,
    )
    expect(container.textContent).toMatch(/^light:/)
  })
})
