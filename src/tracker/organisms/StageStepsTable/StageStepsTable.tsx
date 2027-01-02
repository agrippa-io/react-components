import React from 'react'
import {
  Box,
  Link as MuiLink,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'

import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { formatDateTime, since } from '../../format'
import {
  PILL_SX,
  TrackerLink,
  TrackerStatusPill,
  monoFont,
  statusColor,
} from '../../molecules/shared'
import type { StageStepCiItem, StageStepsTableProps } from '../../types/groupA'
import { useNowMs } from '../shared'

const num = { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const
const ratio = (done: number, total: number) => (total ? `${done}/${total}` : '—')

/**
 * Every step of the stage in plan order: status, wave, estimate, when it
 * started, its last activity, and its checks (criteria met, tests passing
 * or failing, PRs, its latest CI run). Child steps are indented under their parent.
 */
export function StageStepsTable({ steps, now, className }: StageStepsTableProps) {
  const nowMs = useNowMs(now)
  const open = steps.filter((s) => s.leaf && s.status !== 'done' && s.status !== 'left_out').length
  return (
    <SectionPanel
      title="Steps"
      className={className}
      aside={steps.length ? `${open} open of ${steps.filter((s) => s.leaf).length}` : undefined}
    >
      {!steps.length ? (
        <Typography variant="caption">
          No steps yet. Add them with{' '}
          <code>epic add-item &lt;epic&gt; &lt;item&gt; &quot;…&quot; --slice &lt;slice&gt;</code>.
        </Typography>
      ) : (
        <Box sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: 2 }}>
          <Table size="small" aria-label="Steps">
            <TableHead>
              <TableRow>
                <TableCell>Step</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Wave</TableCell>
                <TableCell>Estimate</TableCell>
                <TableCell>Started</TableCell>
                <TableCell>Last activity</TableCell>
                <TableCell>Criteria</TableCell>
                <TableCell>Tests</TableCell>
                <TableCell>PRs</TableCell>
                <TableCell>CI</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {steps.map((s) => (
                <TableRow key={s.key} data-ready={s.ready}>
                  <TableCell sx={{ pl: 2 + s.depth * 2.5, minWidth: 220 }}>
                    <TrackerLink to={s.href} sx={{ fontFamily: monoFont, fontSize: 13, mr: 1 }}>
                      {s.key}
                    </TrackerLink>
                    <Typography
                      component="span"
                      variant="body2"
                      sx={{ fontWeight: s.leaf ? 400 : 600 }}
                    >
                      {s.title}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <TrackerStatusPill status={s.status} sx={PILL_SX} />
                  </TableCell>
                  <TableCell sx={num}>{s.wave}</TableCell>
                  <TableCell sx={num}>{s.estimateLabel ?? '—'}</TableCell>
                  <TableCell sx={num}>{s.startedAt ? formatDateTime(s.startedAt) : '—'}</TableCell>
                  <TableCell sx={num}>{since(s.lastActivityAt, nowMs)}</TableCell>
                  <TableCell sx={num}>{ratio(s.criteria.done, s.criteria.total)}</TableCell>
                  <TableCell sx={num}>
                    {ratio(s.tests.passing, s.tests.total)}
                    {s.tests.failing > 0 && (
                      <Typography
                        component="span"
                        variant="caption"
                        sx={(t) => ({ color: statusColor(t, 'blocked'), ml: 0.75 })}
                      >
                        {s.tests.failing} failing
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={num}>{s.prs || '—'}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }} data-run-state={s.ci?.state}>
                    <RunCell run={s.ci} />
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

/** "run 4127: tests" / "run 4127 failed at lint", linked to the run's portal page when it has one. */
function RunCell({ run }: { run: StageStepCiItem | null }) {
  if (!run) return <>—</>
  return (
    <Typography
      component="span"
      variant="body2"
      sx={run.failed ? (t) => ({ color: statusColor(t, 'blocked') }) : undefined}
    >
      {run.href ? (
        <MuiLink href={run.href} target="_blank" rel="noreferrer" underline="hover" color="inherit">
          {run.text}
        </MuiLink>
      ) : (
        run.text
      )}
    </Typography>
  )
}
