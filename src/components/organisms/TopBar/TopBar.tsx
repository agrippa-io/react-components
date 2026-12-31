import React, { type ReactNode } from 'react'
import { AppBar, Box, Toolbar, Typography, type SxProps, type Theme } from '@mui/material'

import { uiProps } from '../../atoms/Ui'
import type { UserAvatarUser } from '../../atoms/UserAvatar'
import { ThemeModeToggle, type ThemeModeValue } from '../../molecules/ThemeModeToggle'
import { UserMenu, type UserMenuItem } from '../../molecules/UserMenu'

export interface TopBarProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** Text title, shown when `logo` is not given. */
  title?: ReactNode
  /** A logo or brand element; replaces `title`. */
  logo?: ReactNode
  /** Leading slot before the brand, e.g. a menu button for a drawer. */
  leading?: ReactNode
  /** Free slot on the right, before the mode toggle and user menu. */
  actions?: ReactNode
  /** The signed-in user; the user menu shows only when `userMenuItems` is given. */
  user?: UserAvatarUser | null
  userMenuItems?: UserMenuItem[]
  /** Current theme mode; the toggle shows only when `onModeChange` is given. */
  mode?: ThemeModeValue
  onModeChange?: (mode: ThemeModeValue) => void
  /** `fixed` sits above the page, `static` flows with it. */
  position?: 'fixed' | 'static' | 'sticky'
  sx?: SxProps<Theme>
  className?: string
}

/** The top bar: title or logo, an actions slot, a mode toggle and a user menu. Each part is optional. */
export function TopBar({
  ui,
  title,
  logo,
  leading,
  actions,
  user,
  userMenuItems,
  mode = 'system',
  onModeChange,
  position = 'static',
  sx,
  className,
}: TopBarProps) {
  return (
    <AppBar
      {...uiProps(ui ?? 'top-bar')}
      component="header"
      position={position}
      color="inherit"
      elevation={0}
      className={className}
      sx={[{ borderBottom: 1, borderColor: 'divider' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Toolbar sx={{ gap: 2 }}>
        {leading}
        {logo ??
          (title && (
            <Typography variant="h6" component="div" noWrap>
              {title}
            </Typography>
          ))}
        <Box sx={{ flexGrow: 1 }} />
        {actions}
        {onModeChange && <ThemeModeToggle mode={mode} onChange={onModeChange} />}
        {userMenuItems && <UserMenu user={user} items={userMenuItems} />}
      </Toolbar>
    </AppBar>
  )
}
