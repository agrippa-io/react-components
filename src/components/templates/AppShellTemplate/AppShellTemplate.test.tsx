import React from 'react'
import { fireEvent, render as rtlRender, screen } from '@testing-library/react'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AppShellTemplate } from './AppShellTemplate'

const render = (ui: React.ReactElement) =>
  rtlRender(<ThemeProvider theme={createTheme()}>{ui}</ThemeProvider>)

const setWide = (wide: boolean) => {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: wide,
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })) as unknown as typeof window.matchMedia
}

afterEach(() => vi.restoreAllMocks())

describe('AppShellTemplate', () => {
  it('shows a permanent side nav, main, top bar and toasts from md up', () => {
    setWide(true)
    render(
      <AppShellTemplate
        topBar={<header>bar</header>}
        sideNav={<nav>nav</nav>}
        toasts={<b>toast</b>}
        mainTopSlot={<i>top</i>}
        sideNavWidth={280}
        topBarHeight={65}
        sx={[{ m: 0 }]}
      >
        <p>page</p>
      </AppShellTemplate>,
    )
    for (const t of ['bar', 'nav', 'toast', 'top', 'page']) expect(screen.getByText(t)).toBeTruthy()
    expect(screen.queryByLabelText('Open navigation')).toBeNull()
    expect(document.querySelector('aside')).toBeTruthy()
    expect(document.querySelector('[data-ui="app-shell"]')).toBeTruthy()
  })

  it('moves the side nav into a drawer below md, opened by the menu button', () => {
    setWide(false)
    render(
      <AppShellTemplate
        renderTopBar={(menu) => <header>{menu}</header>}
        sideNav={<nav>nav</nav>}
        sx={{ m: 0 }}
      >
        page
      </AppShellTemplate>,
    )
    expect(screen.queryByText('nav')).toBeNull()
    fireEvent.click(screen.getByLabelText('Open navigation'))
    expect(screen.getByText('nav')).toBeTruthy()
    fireEvent.click(screen.getByText('nav'))
  })

  it('has no sidebar or menu button without a side nav', () => {
    setWide(false)
    render(
      <AppShellTemplate renderTopBar={(m) => <header>{m ?? 'none'}</header>}>x</AppShellTemplate>,
    )
    expect(screen.getByText('none')).toBeTruthy()
    expect(document.querySelector('aside')).toBeNull()
  })

  it('closes the drawer on Escape', () => {
    setWide(false)
    render(
      <AppShellTemplate renderTopBar={(m) => <header>{m}</header>} sideNav={<nav>nav</nav>}>
        x
      </AppShellTemplate>,
    )
    fireEvent.click(screen.getByLabelText('Open navigation'))
    fireEvent.keyDown(screen.getByRole('presentation'), { key: 'Escape' })
    expect(screen.getByLabelText('Open navigation').getAttribute('aria-expanded')).toBe('false')
  })

  it('reads the widths from tokens.layout when no prop is given', () => {
    setWide(true)
    const theme = Object.assign(createTheme(), {
      tokens: { layout: { sideNavWidth: 280, topBarHeight: 65 } },
    })
    const { unmount } = rtlRender(
      <ThemeProvider theme={theme}>
        <AppShellTemplate sideNav={<nav>nav</nav>}>x</AppShellTemplate>
      </ThemeProvider>,
    )
    expect(getComputedStyle(document.querySelector('aside') as Element).width).toBe('280px')
    unmount()
    setWide(false)
    rtlRender(
      <ThemeProvider theme={theme}>
        <AppShellTemplate renderTopBar={(m) => <header>{m}</header>} sideNav={<nav>nav</nav>}>
          x
        </AppShellTemplate>
      </ThemeProvider>,
    )
    fireEvent.click(screen.getByLabelText('Open navigation'))
    expect(screen.getByText('nav')).toBeTruthy()
  })
})
