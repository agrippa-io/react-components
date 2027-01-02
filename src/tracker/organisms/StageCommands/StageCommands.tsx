import React, { useState } from 'react'
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material'

import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { monoFont } from '../../molecules/shared'
import type { StageCommandsProps } from '../../types/groupA'

function CopyLine({ command }: { command: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard unavailable (insecure origin): the line stays selectable.
    }
  }
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={0.5}
      sx={{ border: 1, borderColor: 'divider', borderRadius: 1, pl: 1, minWidth: 0 }}
    >
      <Box
        component="code"
        tabIndex={0}
        sx={(t) => ({
          fontFamily: monoFont(t),
          fontSize: 12,
          flex: 1,
          overflowX: 'auto',
          whiteSpace: 'nowrap',
          py: 0.75,
        })}
      >
        {command}
      </Box>
      <Tooltip title={copied ? 'Copied' : 'Copy'}>
        <IconButton
          size="small"
          aria-label={`Copy: ${command}`}
          onClick={() => {
            void copy()
          }}
          sx={{ fontSize: 13 }}
        >
          {copied ? '✓' : '⧉'}
        </IconButton>
      </Tooltip>
    </Stack>
  )
}

/** Copyable CLI commands for the stage's next moves (from the workspace root). */
export function StageCommands({ commands, className }: StageCommandsProps) {
  return (
    <SectionPanel title="Run it" aside="from the workspace root" className={className}>
      <Stack gap={1}>
        {commands.map((c) => (
          <Stack key={c.command} gap={0.25}>
            <Typography variant="caption" color="text.secondary">
              {c.label}
            </Typography>
            <CopyLine command={c.command} />
          </Stack>
        ))}
      </Stack>
    </SectionPanel>
  )
}
