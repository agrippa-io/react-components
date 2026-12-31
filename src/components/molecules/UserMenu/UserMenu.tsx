import React, { useState, type ReactNode } from 'react'
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'

import { UserAvatar, type UserAvatarUser } from '../../atoms/UserAvatar'
import { uiProps } from '../../atoms/Ui'

export interface UserMenuItem {
  key: string
  label: string
  icon?: ReactNode
  onSelect: () => void
  /** Draw a divider above this item (for sign out). */
  dividerBefore?: boolean
}

export interface UserMenuProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  user?: UserAvatarUser | null
  items: UserMenuItem[]
  'aria-label'?: string
}

/** The avatar button and its dropdown. Items are data; the app supplies navigation and sign out. */
export function UserMenu({
  user,
  items,
  ui,
  'aria-label': ariaLabel = 'account menu',
}: UserMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const close = () => setAnchor(null)
  return (
    <>
      <IconButton
        {...uiProps(ui ?? 'user-menu')}
        size="small"
        aria-label={ariaLabel}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        <UserAvatar user={user} />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {items.flatMap((item) => [
          ...(item.dividerBefore ? [<Divider key={`${item.key}-divider`} />] : []),
          <MenuItem
            key={item.key}
            onClick={() => {
              close()
              item.onSelect()
            }}
          >
            {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
            <ListItemText>{item.label}</ListItemText>
          </MenuItem>,
        ])}
      </Menu>
    </>
  )
}
