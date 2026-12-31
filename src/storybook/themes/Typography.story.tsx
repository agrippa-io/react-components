import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { Stack, Typography, useTheme } from '@mui/material'

import { themeStoryTitle } from '../storyTitle'

const VARIANTS = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'subtitle1',
  'subtitle2',
  'body1',
  'body2',
  'button',
  'caption',
  'overline',
] as const

/** Every typography variant of the selected theme, with its font, size and weight. */
const TypographyPage = () => {
  const { typography } = useTheme()
  return (
    <Stack spacing={2}>
      <Typography variant="caption" color="text.secondary">
        Font family: {typography.fontFamily}. Base size: {typography.fontSize}px.
      </Typography>
      {VARIANTS.map((variant) => {
        const style = typography[variant]
        return (
          <Stack key={variant} spacing={0.5}>
            <Typography variant="caption" color="text.secondary">
              {variant} · {String(style.fontSize)} · {String(style.fontWeight)} ·{' '}
              {String(style.lineHeight)}
            </Typography>
            <Typography variant={variant}>The quick brown fox jumps over the lazy dog</Typography>
          </Stack>
        )
      })}
    </Stack>
  )
}

const meta: Meta<typeof TypographyPage> = {
  title: themeStoryTitle('Typography'),
  component: TypographyPage,
}
export default meta

export const Default: StoryObj<typeof TypographyPage> = {}
