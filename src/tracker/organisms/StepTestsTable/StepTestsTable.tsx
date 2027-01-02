import React from 'react'
import { Box, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'

import { StatusPill } from '../../../components/atoms/StatusPill'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { TEST_STATUS_LABEL } from '../../labels'
import { monoFont } from '../../molecules/shared'
import type { StepTestRow, StepTestsTableProps } from '../../types/groupA'
import { StepCell, pillProps } from '../shared'

/** The step's test cases: `Status | Test case | Description`; `showStep` adds a Step column (the stage page). */
export function StepTestsTable({ tests, showStep = false, className }: StepTestsTableProps) {
  const count = (s: StepTestRow['status']) => tests.filter((t) => t.status === s).length
  const summary = (['passing', 'failing', 'planned', 'skipped'] as const)
    .map((s) => [s, count(s)] as const)
    .filter(([, n]) => n)
    .map(([s, n]) => `${n} ${s}`)
    .join(' · ')
  return (
    <SectionPanel title="Tests" aside={summary || undefined} className={className}>
      {!tests.length ? (
        <Typography variant="caption">No test cases recorded yet.</Typography>
      ) : (
        <Box sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: 2 }}>
          <Table size="small" aria-label="Tests">
            <TableHead>
              <TableRow>
                {showStep && <TableCell>Step</TableCell>}
                <TableCell>Status</TableCell>
                <TableCell>Test case</TableCell>
                <TableCell>Description</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tests.map((t) => (
                <TableRow key={`${t.step?.key ?? ''}:${t.name}`}>
                  {showStep && (
                    <TableCell>
                      <StepCell step={t.step} />
                    </TableCell>
                  )}
                  <TableCell>
                    <StatusPill {...pillProps(TEST_STATUS_LABEL, t.status)} />
                  </TableCell>
                  <TableCell sx={{ fontFamily: monoFont, fontSize: 13, overflowWrap: 'anywhere' }}>
                    {t.name}
                  </TableCell>
                  <TableCell>
                    <InlineMarkdown source={t.description} />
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
