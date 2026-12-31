import React from 'react'

import { Avatar, type AvatarProps } from '@mui/material'

import { uiProps } from '../Ui'

/** The user as the avatar needs them: a plain view model, not the app's auth user. */
export interface UserAvatarUser {
  displayName?: string
  avatarUrl?: string
}

export interface UserAvatarProps extends AvatarProps {
  user?: UserAvatarUser | null
  /** The element id (`data-ui`), emitted only when set. */
  ui?: string
}

/** Up to two initials of a name, `?` for none. */
export const initialsOf = (name?: string) =>
  (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?'

/** The user's picture, or their initials on the primary colour. 32px. */
export const UserAvatar = ({ user, ui, sx, ...props }: UserAvatarProps) => {
  if (user?.avatarUrl) {
    return (
      <Avatar
        alt={user.displayName}
        src={user.avatarUrl}
        {...uiProps(ui)}
        sx={{ width: 32, height: 32, ...sx }}
        {...props}
      />
    )
  }
  return (
    <Avatar
      {...uiProps(ui)}
      sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 14, ...sx }}
      {...props}
    >
      {initialsOf(user?.displayName)}
    </Avatar>
  )
}
