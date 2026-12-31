import React, { type ElementType, type ReactNode } from 'react'
import { ListItemButton, ListItemIcon, ListItemText, type SxProps, type Theme } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface NavLinkProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  label: ReactNode
  icon?: ReactNode
  /** The target; rendered as a plain anchor unless `component` is set. */
  href?: string
  /** Router link component (for example the router's `Link`); it receives `href` as `to`. */
  component?: ElementType
  active?: boolean
  disabled?: boolean
  /** Indent one level, for a link inside a section. */
  nested?: boolean
  onClick?: () => void
  sx?: SxProps<Theme>
}

/** One navigation entry: icon, label, active state. Router-agnostic. */
export function NavLink({
  label,
  icon,
  href,
  component,
  active = false,
  disabled = false,
  nested = false,
  onClick,
  ui,
  sx,
}: NavLinkProps) {
  const linkProps: Record<string, unknown> = {}
  if (href !== undefined) {
    if (component) linkProps.to = href
    else linkProps.href = href
    linkProps.component = component ?? 'a'
  }
  return (
    <ListItemButton
      {...uiProps(ui ?? 'nav-link')}
      {...linkProps}
      selected={active}
      disabled={disabled}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      sx={[{ borderRadius: 1, pl: nested ? 4 : 2 }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {icon && <ListItemIcon sx={{ minWidth: 36 }}>{icon}</ListItemIcon>}
      <ListItemText primary={label} primaryTypographyProps={{ variant: 'body2' }} />
    </ListItemButton>
  )
}
