import React from 'react'
import { Box, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'

import { StatusPill } from '../../../components/atoms/StatusPill'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { STATUS_PILL } from '../../labels'
import { monoFont } from '../../molecules/shared'
import type { StepChangesTableProps } from '../../types/groupA'
import { StepCell, pillProps } from '../shared'

const mono = { fontFamily: monoFont, fontSize: 13 } as const

/**
 * The code changes the step makes: `Status | File | Method / const | Description`.
 * `showStep` (the stage page) adds a Step column: each change's step, or "stage".
 */
export function StepChangesTable({ changes, showStep = false, className }: StepChangesTableProps) {
  const done = changes.filter((c) => c.status === 'done').length
  return (
    <SectionPanel
      title="Changes"
      aside={changes.length ? `${done} of ${changes.length} done` : undefined}
      className={className}
    >
      {!changes.length ? (
        <Typography variant="caption">No changes recorded yet.</Typography>
      ) : (
        <Box sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: 2 }}>
          <Table size="small" aria-label="Changes">
            <TableHead>
              <TableRow>
                {showStep && <TableCell>Step</TableCell>}
                <TableCell>Status</TableCell>
                <TableCell>File</TableCell>
                <TableCell>Method / const</TableCell>
                <TableCell>Description</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {changes.map((c) => (
                <TableRow key={`${c.step?.key ?? ''}:${c.file}#${c.symbol ?? ''}`}>
                  {showStep && (
                    <TableCell>
                      <StepCell step={c.step} />
                    </TableCell>
                  )}
                  <TableCell>
                    <StatusPill {...pillProps(STATUS_PILL, c.status)} />
                  </TableCell>
                  <TableCell sx={{ ...mono, overflowWrap: 'anywhere' }}>{c.file}</TableCell>
                  <TableCell sx={mono}>
                    {c.symbol ?? (
                      <Typography component="span" variant="caption">
                        whole file
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <InlineMarkdown source={c.description} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </SectionPanel>
  )
}
