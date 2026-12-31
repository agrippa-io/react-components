import React, { useState, type ReactNode } from 'react'
import {
  Box,
  Collapse,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  SvgIcon,
} from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface NavSectionProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  title: ReactNode
  icon?: ReactNode
  /** Initial state when uncontrolled. */
  defaultOpen?: boolean
  /** Controlled open state. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** The section's `NavLink`s. */
  children?: ReactNode
}

/** A collapsible group of navigation links (accordion). */
export function NavSection({
  title,
  icon,
  defaultOpen = false,
  open,
  onOpenChange,
  children,
  ui,
}: NavSectionProps) {
  const [inner, setInner] = useState(defaultOpen)
  const isOpen = open ?? inner
  const toggle = () => {
    const next = !isOpen
    if (open === undefined) setInner(next)
    onOpenChange?.(next)
  }
  return (
    <Box {...uiProps(ui ?? 'nav-section')}>
      <ListItemButton onClick={toggle} aria-expanded={isOpen} sx={{ borderRadius: 1 }}>
        {icon && <ListItemIcon sx={{ minWidth: 36 }}>{icon}</ListItemIcon>}
        <ListItemText
          primary={title}
          primaryTypographyProps={{ variant: 'body2', fontWeight: 600 }}
        />
        <SvgIcon
          fontSize="small"
          sx={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }}
        >
          <path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z" />
        </SvgIcon>
      </ListItemButton>
      <Collapse in={isOpen} unmountOnExit>
        <List disablePadding>{children}</List>
      </Collapse>
    </Box>
  )
}
