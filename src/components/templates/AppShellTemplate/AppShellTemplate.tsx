import React, { useState, type ReactNode } from 'react'
import { Box, Drawer, IconButton, useMediaQuery, type SxProps, type Theme } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface AppShellTemplateProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** The top bar organism. */
  topBar?: ReactNode
  /** Called with the menu button, to place it in a `TopBar` `leading` slot below `md`. Wins over `topBar`. */
  renderTopBar?: (menuButton: ReactNode) => ReactNode
  /** The side nav organism. Permanent from `md` up, in a drawer below. */
  sideNav?: ReactNode
  /** Page content. */
  children?: ReactNode
  /** Where toasts render (a snackbar queue the app owns). */
  toasts?: ReactNode
  /** Shown above the main column's padding, e.g. a progress bar. */
  mainTopSlot?: ReactNode
  /** Sidebar width in px; defaults to `tokens.layout.sideNavWidth`, else 232. */
  sideNavWidth?: number
  /** Top bar height in px; defaults to `tokens.layout.topBarHeight`, else 64. */
  topBarHeight?: number
  /** Label of the menu button that opens the drawer. */
  menuLabel?: string
  sx?: SxProps<Theme>
}

type Layout = { sideNavWidth?: number; topBarHeight?: number }
const layoutOf = (theme: Theme): Layout =>
  (theme as unknown as { tokens?: { layout?: Layout } }).tokens?.layout ?? {}

function MenuIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M3 5h14M3 10h14M3 15h14" />
    </svg>
  )
}

/**
 * The app shell: a top bar over a side nav and the main column. The side nav
 * is permanent from `md` up and a drawer below it. Widths and bar height come
 * from the theme (`tokens.layout`) or props. It takes slots only: no data and no routes.
 */
export function AppShellTemplate({
  ui,
  topBar,
  renderTopBar,
  sideNav,
  children,
  toasts,
  mainTopSlot,
  sideNavWidth,
  topBarHeight,
  menuLabel = 'Open navigation',
  sx,
}: AppShellTemplateProps) {
  const wide = useMediaQuery((t: Theme) => t.breakpoints.up('md'), { noSsr: true })
  const [open, setOpen] = useState(false)
  const menuButton =
    !wide && sideNav ? (
      <IconButton
        edge="start"
        color="inherit"
        aria-label={menuLabel}
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <MenuIcon />
      </IconButton>
    ) : null
  const width = (t: Theme) => sideNavWidth ?? layoutOf(t).sideNavWidth ?? 232
  const barHeight = (t: Theme) => topBarHeight ?? layoutOf(t).topBarHeight ?? 64
  return (
    <Box
      {...uiProps(ui ?? 'app-shell')}
      sx={[
        { minHeight: '100vh', bgcolor: 'background.default' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {renderTopBar ? renderTopBar(menuButton) : topBar}
      <Box sx={{ display: 'flex' }}>
        {sideNav &&
          (wide ? (
            <Box
              component="aside"
              sx={(t) => ({
                width: width(t),
                flexShrink: 0,
                position: 'sticky',
                top: barHeight(t),
                alignSelf: 'flex-start',
                height: `calc(100vh - ${barHeight(t)}px)`,
                overflowY: 'auto',
                borderRight: 1,
                borderColor: 'divider',
              })}
            >
              {sideNav}
            </Box>
          ) : (
            <Drawer
              open={open}
              onClose={() => setOpen(false)}
              slotProps={{ paper: { sx: (t: Theme) => ({ width: width(t) }) } }}
            >
              <Box onClick={() => setOpen(false)}>{sideNav}</Box>
            </Drawer>
          ))}
        <Box component="main" sx={{ flex: 1, minWidth: 0, position: 'relative' }}>
          {mainTopSlot}
          <Box sx={{ p: { xs: 2, md: 3 } }}>{children}</Box>
        </Box>
      </Box>
      {toasts}
    </Box>
  )
}
