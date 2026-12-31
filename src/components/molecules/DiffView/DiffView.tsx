import React, { useMemo } from 'react'
import { Box } from '@mui/material'

export type DiffLineKind = 'same' | 'add' | 'remove'
export interface DiffLine {
  kind: DiffLineKind
  text: string
}

/** Line diff by longest common subsequence. */
export function diffLines(before: string, after: string): DiffLine[] {
  const a = before === '' ? [] : before.split('\n')
  const b = after === '' ? [] : after.split('\n')
  const table: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0),
  )
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i][j] =
        a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1])
    }
  }
  const out: DiffLine[] = []
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ kind: 'same', text: a[i] })
      i++
      j++
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      out.push({ kind: 'remove', text: a[i++] })
    } else {
      out.push({ kind: 'add', text: b[j++] })
    }
  }
  while (i < a.length) out.push({ kind: 'remove', text: a[i++] })
  while (j < b.length) out.push({ kind: 'add', text: b[j++] })
  return out
}

export interface DiffViewProps {
  before: string
  after: string
  /** Accessible name of the region. */
  label?: string
  maxHeight?: number | string
  testId?: string
}

const MARK: Record<DiffLineKind, string> = { same: ' ', add: '+', remove: '-' }

/** A unified line diff of two texts. Added and removed lines are marked with +/- as well as colour. */
export function DiffView({
  before,
  after,
  label = 'Diff',
  maxHeight = 360,
  testId,
}: DiffViewProps) {
  const lines = useMemo(() => diffLines(before, after), [before, after])
  return (
    <Box
      component="pre"
      data-ui="diff-view"
      data-testid={testId}
      role="region"
      aria-label={label}
      tabIndex={0}
      sx={{
        m: 0,
        maxHeight,
        overflow: 'auto',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
        fontSize: 13,
        lineHeight: 1.5,
        bgcolor: 'background.default',
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
      }}
    >
      {lines.map((line, index) => (
        <Box
          key={index}
          component="div"
          data-diff={line.kind}
          sx={{
            px: 1.5,
            whiteSpace: 'pre',
            bgcolor:
              line.kind === 'add'
                ? 'success.light'
                : line.kind === 'remove'
                  ? 'error.light'
                  : undefined,
            opacity: line.kind === 'same' ? 0.8 : 1,
          }}
        >
          {MARK[line.kind]} {line.text}
        </Box>
      ))}
    </Box>
  )
}
