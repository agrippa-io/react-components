import React from 'react'
import { Typography } from '@mui/material'

import { CopyableCode } from '../CopyableCode/CopyableCode'

export interface JsonViewerProps {
  value: unknown
  /** Accessible name of the region ("Event payload"). */
  label: string
  maxHeight?: number | string
  emptyText?: string
  testId?: string
}

/** Pretty-prints a value as JSON. Falls back to `String(value)` for what JSON cannot hold (cycles, BigInt). */
export function toPrettyJson(value: unknown): string {
  try {
    const text = JSON.stringify(value, null, 2)
    return text === undefined ? String(value) : text
  } catch {
    return String(value)
  }
}

/** Read-only JSON (event payloads, entitlements) with a copy button. */
export function JsonViewer({
  value,
  label,
  maxHeight = 360,
  emptyText = 'No data',
  testId,
}: JsonViewerProps) {
  if (value === undefined || value === null) {
    return (
      <Typography
        variant="body2"
        color="text.secondary"
        role="note"
        aria-label={label}
        data-testid={testId}
      >
        {emptyText}
      </Typography>
    )
  }
  return (
    <CopyableCode code={toPrettyJson(value)} label={label} maxHeight={maxHeight} testId={testId} />
  )
}
