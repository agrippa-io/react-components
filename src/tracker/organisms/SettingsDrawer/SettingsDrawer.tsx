import React, { useId } from 'react'
import { Box, Drawer, IconButton, Stack, Typography } from '@mui/material'

import { AppLink } from '../../../components/atoms/AppLink'
import { Eyebrow } from '../../../components/atoms/Eyebrow'
import type { SettingsDrawerProps } from '../../types/groupC'

export type { SettingsDrawerProps }

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M5 5l10 10M15 5L5 15" />
    </svg>
  )
}

/**
 * The per-epic and per-slice settings, in a drawer on the right, with a link
 * to the tracker-wide ones they inherit from (when `globalSettingsHref` is given).
 */
export function SettingsDrawer({
  open,
  onClose,
  title,
  children,
  globalSettingsHref,
  className,
}: SettingsDrawerProps) {
  const id = useId()
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      className={className}
      PaperProps={
        {
          role: 'dialog',
          'aria-modal': true,
          'aria-labelledby': id,
          sx: { width: 'min(620px, 100vw)', bgcolor: 'background.default' },
        } as object
      }
    >
      <Stack gap={2} sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={2}>
          <Stack gap={0.5}>
            <Eyebrow>Settings</Eyebrow>
            <Typography variant="h2" id={id}>
              {title}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              An override here wins over what it inherits (a slice&apos;s from its epic, then the{' '}
              {globalSettingsHref ? (
                <AppLink to={globalSettingsHref} onClick={onClose}>
                  tracker-wide settings
                </AppLink>
              ) : (
                'tracker-wide settings'
              )}
              ); Reset falls back to those. Changes take effect live.
            </Typography>
          </Stack>
          <IconButton aria-label="Close settings" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <Box>{children}</Box>
      </Stack>
    </Drawer>
  )
}
