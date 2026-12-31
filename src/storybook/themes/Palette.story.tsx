import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { Box, Stack, Typography, useTheme } from '@mui/material'

import { themeStoryTitle } from '../storyTitle'

const GROUPS = ['primary', 'secondary', 'error', 'warning', 'info', 'success'] as const
const SHADES = ['light', 'main', 'dark', 'contrastText'] as const

const Swatch = ({ label, color, text }: { label: string; color: string; text?: string }) => (
  <Box
    sx={{
      width: 132,
      height: 64,
      p: 1,
      borderRadius: 1,
      border: 1,
      borderColor: 'divider',
      bgcolor: color,
      color: text ?? 'text.primary',
    }}
  >
    <Typography variant="caption" display="block">
      {label}
    </Typography>
    <Typography variant="caption" display="block">
      {color}
    </Typography>
  </Box>
)

/** The MUI palette of the selected theme and mode. */
const Palette = () => {
  const { palette } = useTheme()
  return (
    <Stack spacing={3}>
      {GROUPS.map((group) => (
        <Stack key={group} spacing={1}>
          <Typography variant="subtitle2">{group}</Typography>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {SHADES.map((shade) => (
              <Swatch
                key={shade}
                label={`${group}.${shade}`}
                color={palette[group][shade]}
                text={shade === 'contrastText' ? palette[group].main : palette[group].contrastText}
              />
            ))}
          </Stack>
        </Stack>
      ))}
      <Stack spacing={1}>
        <Typography variant="subtitle2">background, text, divider</Typography>
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
          <Swatch label="background.default" color={palette.background.default} />
          <Swatch label="background.paper" color={palette.background.paper} />
          <Swatch
            label="text.primary"
            color={palette.text.primary}
            text={palette.background.default}
          />
          <Swatch
            label="text.secondary"
            color={palette.text.secondary}
            text={palette.background.default}
          />
          <Swatch label="divider" color={palette.divider} />
        </Stack>
      </Stack>
    </Stack>
  )
}

const meta: Meta<typeof Palette> = {
  title: themeStoryTitle('Palette'),
  component: Palette,
}
export default meta

export const Default: StoryObj<typeof Palette> = {}
