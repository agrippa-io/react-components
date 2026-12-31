import React, { type ElementType, type ReactNode } from 'react'
import { Box, List, type SxProps, type Theme } from '@mui/material'

import { CountBadge } from '../../atoms/CountBadge'
import { uiProps } from '../../atoms/Ui'
import { NavLink } from '../../molecules/NavLink'
import { NavSection } from '../../molecules/NavSection'

export interface SideNavLink {
  key: string
  label: ReactNode
  icon?: ReactNode
  href?: string
  /** Count shown at the end of the entry; a zero renders nothing. */
  badge?: number
  badgeTone?: string
  /** Left out of the nav. */
  hidden?: boolean
  /** Shown but not clickable. */
  disabled?: boolean
  onClick?: () => void
}

export interface SideNavSection {
  key: string
  /** Without a title the links render flat, with no collapsible header. */
  title?: ReactNode
  icon?: ReactNode
  hidden?: boolean
  defaultOpen?: boolean
  links: SideNavLink[]
}

export interface SideNavProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** The nav model: the app builds it and leaves out or disables what the user may not open. */
  sections: SideNavSection[]
  /** Key of the active link. */
  activeKey?: string
  /** Router link component, passed to each `NavLink`. */
  linkComponent?: ElementType
  /** Width in px; defaults to the theme's `tokens.layout.sideNavWidth`, else 232. */
  width?: number
  header?: ReactNode
  footer?: ReactNode
  sx?: SxProps<Theme>
}

/** The side navigation, rendered from a nav model; widths come from the theme or props. */
export function SideNav({
  sections,
  activeKey,
  linkComponent,
  width,
  header,
  footer,
  ui,
  sx,
}: SideNavProps) {
  const renderLink = (l: SideNavLink, nested: boolean) => (
    <NavLink
      key={l.key}
      ui={`nav-link-${l.key}`}
      label={
        l.badge ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>{l.label}</span>
            <CountBadge count={l.badge} tone={l.badgeTone} />
          </Box>
        ) : (
          l.label
        )
      }
      icon={l.icon}
      href={l.href}
      component={linkComponent}
      active={l.key === activeKey}
      disabled={l.disabled}
      nested={nested}
      onClick={l.onClick}
    />
  )
  return (
    <Box
      component="nav"
      {...uiProps(ui ?? 'side-nav')}
      sx={[
        (theme: Theme) => ({
          width:
            width ??
            (theme as unknown as { tokens?: { layout?: { sideNavWidth?: number } } }).tokens?.layout
              ?.sideNavWidth ??
            232,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {header}
      <List sx={{ flex: 1, overflowY: 'auto' }}>
        {sections
          .filter((s) => !s.hidden)
          .map((s) => {
            const links = s.links.filter((l) => !l.hidden)
            if (links.length === 0) return null
            if (!s.title) return links.map((l) => renderLink(l, false))
            return (
              <NavSection
                key={s.key}
                ui={`nav-section-${s.key}`}
                title={s.title}
                icon={s.icon}
                defaultOpen={s.defaultOpen ?? links.some((l) => l.key === activeKey)}
              >
                {links.map((l) => renderLink(l, true))}
              </NavSection>
            )
          })}
      </List>
      {footer}
    </Box>
  )
}
