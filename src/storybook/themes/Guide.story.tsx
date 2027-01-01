import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { Box, Stack, Typography } from '@mui/material'

import { GUIDE } from './guide'

const GuidePage = () => (
  <Stack spacing={4} sx={{ maxWidth: 960 }} data-testid="theme-guide">
    <Stack spacing={1}>
      <Typography variant="h4">Theme builder: designer guide</Typography>
      <Typography color="text.secondary">
        Change a theme, make a new one, share it and hand it to a developer, all in the Theme panel
        of this Storybook. The long form is docs/theme-builder.md.
      </Typography>
    </Stack>
    {GUIDE.map((section) => (
      <Stack key={section.id} spacing={2} component="section">
        <Typography variant="h5">{section.title}</Typography>
        {section.steps.map((step) => (
          <Stack key={step.title} spacing={1}>
            <Typography variant="subtitle1">{step.title}</Typography>
            <Typography variant="body2">{step.text}</Typography>
            {step.image && (
              <Box
                component="img"
                src={step.image}
                alt={step.alt}
                sx={{ maxWidth: '100%', border: 1, borderColor: 'divider', borderRadius: 1 }}
              />
            )}
          </Stack>
        ))}
      </Stack>
    ))}
  </Stack>
)

const meta: Meta<typeof GuidePage> = {
  title: 'Themes/Guide',
  component: GuidePage,
  // Text and pictures that yarn docs:screenshots rewrites: a baseline would change with each run.
  tags: ['!visual'],
}
export default meta

export const Default: StoryObj<typeof GuidePage> = {}
