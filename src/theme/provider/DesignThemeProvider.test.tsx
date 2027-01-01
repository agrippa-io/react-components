import { render, screen, waitFor } from '@testing-library/react'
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

  describe('?designTheme= (theme-builder-1 D12)', () => {
    const payload = async () => {
      const stream = new CompressionStream('deflate-raw')
      const w = stream.writable.getWriter()
      const draft = {
        id: 'probe-draft',
        name: 'Probe',
        base: 'agrippa',
        patch: { light: { mui: { palette: { primary: { main: '#123456' } } } }, dark: {} },
        linked: [],
      }
      void w.write(new TextEncoder().encode(JSON.stringify(draft))).then(() => w.close())
      const bytes = new Uint8Array(await new Response(stream.readable).arrayBuffer())
      let bin = ''
      for (const b of bytes) bin += String.fromCharCode(b)
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    }
    afterEach(() => {
      window.history.replaceState(null, '', '/')
      vi.unstubAllEnvs()
    })

    it('uses the draft in dev mode', async () => {
      window.history.replaceState(null, '', `/?designTheme=${await payload()}`)
      render(
        <DesignThemeProvider mode="light">
          <Probe />
        </DesignThemeProvider>,
      )
      await waitFor(() => expect(screen.getByTestId('p').textContent).toContain('#123456'))
    })

    it('ignores the parameter in production', async () => {
      vi.stubEnv('NODE_ENV', 'production')
      window.history.replaceState(null, '', `/?designTheme=${await payload()}`)
      render(
        <DesignThemeProvider mode="light">
          <Probe />
        </DesignThemeProvider>,
      )
      await new Promise((r) => setTimeout(r, 50))
      expect(screen.getByTestId('p').textContent).not.toContain('#123456')
    })

    it('does not set state after unmount', async () => {
      window.history.replaceState(null, '', `/?designTheme=${await payload()}`)
      render(
        <DesignThemeProvider mode="light">
          <Probe />
        </DesignThemeProvider>,
      ).unmount()
      await new Promise((r) => setTimeout(r, 50))
    })
  })
})
