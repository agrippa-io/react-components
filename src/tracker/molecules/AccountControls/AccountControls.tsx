import React from 'react'
import { Box, Button, MenuItem, TextField } from '@mui/material'

import type { AccountControlsProps } from '../../types/groupC'

export type { AccountControlsProps }

/**
 * The app bar's account controls: the org switcher, which picks the org every
 * request runs in, and Sign out. With one org the switcher only shows it.
 */
export function AccountControls({
  orgs,
  activeOrg,
  onOrgChange,
  onSignOut,
  signingOut = false,
  className,
}: AccountControlsProps) {
  // The active org is always listed, by name when known, so the switcher never shows blank.
  const options =
    activeOrg && !orgs.some((o) => o.id === activeOrg)
      ? [{ id: activeOrg, name: activeOrg }, ...orgs]
      : orgs
  return (
    <Box className={className} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {options.length > 0 && (
        <TextField
          select
          size="small"
          label="Organization"
          value={activeOrg ?? ''}
          disabled={options.length < 2}
          onChange={(e) => onOrgChange(e.target.value)}
          sx={{ minWidth: 160 }}
        >
          {!activeOrg && (
            <MenuItem value="" disabled>
              Choose an organization
            </MenuItem>
          )}
          {options.map((org) => (
            <MenuItem key={org.id} value={org.id}>
              {org.name}
            </MenuItem>
          ))}
        </TextField>
      )}
      <Button
        color="inherit"
        variant="outlined"
        size="small"
        onClick={onSignOut}
        disabled={signingOut}
      >
        {signingOut ? 'Signing out…' : 'Sign out'}
      </Button>
    </Box>
  )
}
