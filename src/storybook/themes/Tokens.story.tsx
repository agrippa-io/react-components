import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { Box, Stack, Typography, useTheme } from '@mui/material'

import type { ThemeTokens } from '../../theme'
import { themeStoryTitle } from '../storyTitle'

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Stack spacing={1}>
    <Typography variant="subtitle2">{title}</Typography>
    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
      {children}
    </Stack>
  </Stack>
)

const Colour = ({ label, color }: { label: string; color: string }) => (
  <Box
    sx={{
      width: 132,
      p: 1,
      borderRadius: 1,
      border: 1,
      borderColor: 'divider',
      bgcolor: 'background.paper',
    }}
  >
    <Box
      sx={{ height: 32, borderRadius: 0.5, border: 1, borderColor: 'divider', bgcolor: color }}
    />
    <Typography variant="caption" display="block">
      {label}
    </Typography>
    <Typography variant="caption" display="block" color="text.secondary">
      {color}
    </Typography>
  </Box>
)

/** The design tokens of the selected theme and mode: the values MUI has no key for. */
const Tokens = () => {
  const tokens: ThemeTokens = useTheme().tokens
  const { status = {}, chart = [], surface = {}, line = {}, font = {}, size = {}, ...rest } = tokens
  return (
    <Stack spacing={3} data-testid="tokens">
      <Group title="status">
        {Object.entries(status).flatMap(([tone, t]) => [
          <Colour key={`${tone}.main`} label={`${tone}.main`} color={t.main} />,
          ...(t.background
            ? [
                <Colour
                  key={`${tone}.background`}
                  label={`${tone}.background`}
                  color={t.background}
                />,
              ]
            : []),
          ...(t.border
            ? [<Colour key={`${tone}.border`} label={`${tone}.border`} color={t.border} />]
            : []),
        ])}
      </Group>
      <Group title="chart">
        {chart.map((c, i) => (
          <Colour key={i} label={`chart[${i}]`} color={c} />
        ))}
      </Group>
      <Group title="surface">
        {Object.entries(surface).map(([k, v]) => (
          <Colour key={k} label={`surface.${k}`} color={v} />
        ))}
      </Group>
      <Group title="line">
        {Object.entries(line).map(([k, v]) => (
          <Colour key={k} label={`line.${k}`} color={v} />
        ))}
      </Group>
      <Stack spacing={1}>
        <Typography variant="subtitle2">font</Typography>
        {Object.entries(font).map(([k, v]) => (
          <Typography key={k} sx={{ fontFamily: v }}>
            font.{k}: {v}
          </Typography>
        ))}
      </Stack>
      <Stack spacing={1}>
        <Typography variant="subtitle2">size</Typography>
        {Object.entries(size).map(([k, v]) => (
          <Typography key={k}>
            size.{k}: {String(v)}
          </Typography>
        ))}
      </Stack>
      {Object.entries(rest).map(([k, v]) => (
        <Stack key={k} spacing={1}>
          <Typography variant="subtitle2">{k}</Typography>
          {typeof v === 'object' && v !== null ? (
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
              {Object.entries(v as Record<string, unknown>).map(([name, value]) =>
                typeof value === 'string' ? (
                  <Colour key={name} label={`${k}.${name}`} color={value} />
                ) : null,
              )}
            </Stack>
          ) : (
            <Typography>{String(v)}</Typography>
          )}
        </Stack>
      ))}
    </Stack>
  )
}

const meta: Meta<typeof Tokens> = {
  title: themeStoryTitle('Tokens'),
  component: Tokens,
}
export default meta

export const Default: StoryObj<typeof Tokens> = {}
