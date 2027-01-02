import React from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { mono, tk } from './trackerTheme'

/** A filled circle with a tick (passed) or a cross (failed); the colour is the text colour. */
function TestIcon({ kind }: { kind: 'passed' | 'failed' }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 16 16"
      aria-hidden
      sx={{ width: 16, height: 16, flex: 'none', display: 'block' }}
    >
      <circle cx="8" cy="8" r="8" fill="currentColor" />
      <path
        d={kind === 'passed' ? 'M4.5 8.3l2.3 2.3 4.7-5' : 'M5.3 5.3l5.4 5.4M10.7 5.3l-5.4 5.4'}
        fill="none"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Box>
  )
}

/** A count beside its icon: green for passed, red for failed; a zero is drawn muted. */
export function TestCount({ kind, count }: { kind: 'passed' | 'failed'; count: number }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={0.5}
      data-testid={`ci-queue-${kind}`}
      sx={(t) => ({
        color: count ? (kind === 'passed' ? tk(t).status.done.main : tk(t).limit) : 'text.disabled',
        whiteSpace: 'nowrap',
      })}
    >
      <TestIcon kind={kind} />
      <Typography
        component="span"
        sx={{
          ...mono,
          fontSize: 13,
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
          color: 'inherit',
        }}
      >
        {count}
      </Typography>
      <Typography
        component="span"
        variant="caption"
        sx={{ color: count ? 'inherit' : 'text.disabled' }}
      >
        {kind}
      </Typography>
    </Stack>
  )
}
