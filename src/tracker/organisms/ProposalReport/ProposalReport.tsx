import React, { useState } from 'react'
import {
  Box,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'

import { CheckBadge } from '../../../components/atoms/CheckBadge'
import { Eyebrow } from '../../../components/atoms/Eyebrow'
import { ScoreBar } from '../../../components/molecules/ScoreBar'
import { scoreTone } from '../../labels'
import { RecommendationCard } from '../../molecules/RecommendationCard'
import { monoFont } from '../../molecules/shared'
import type {
  CheckStatusKey,
  ProposalCategoryKey,
  ProposalPriorityKey,
  ProposalReportModel as Report,
  ProposalReportProps,
  RepoKindKey,
} from '../../types'

const CHECK_LABEL = (s: CheckStatusKey) =>
  ({ pass: 'Pass', partial: 'Partial', missing: 'Missing' })[s]
const PRIORITIES: { key: ProposalPriorityKey; label: string }[] = [
  { key: 'high', label: 'High priority' },
  { key: 'medium', label: 'Medium priority' },
  { key: 'low', label: 'Low priority' },
]
const KINDS: { key: RepoKindKey | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'service', label: 'Services' },
  { key: 'app', label: 'Apps' },
  { key: 'package', label: 'Packages' },
]

/** Overall and per-category scores, with each area as a bar. */
function Scores({ report }: { report: Report }) {
  return (
    <Paper
      component="section"
      aria-labelledby="scores-heading"
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <Stack direction="row" alignItems="baseline" gap={2} flexWrap="wrap">
        <Typography id="scores-heading" variant="h2">
          Scores
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {report.counts.services} services · {report.counts.apps} apps · {report.counts.packages}{' '}
          packages
        </Typography>
      </Stack>
      <Box
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        }}
      >
        {report.categories.map((c) => (
          <Stack key={c.category} gap={1} role="group" aria-label={`${c.label}: ${c.score}%`}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline">
              <Typography variant="subtitle2" fontWeight={600}>
                {c.label}
              </Typography>
              <Typography
                variant="h3"
                component="span"
                sx={(t) => ({
                  color: t.tokens.status?.[scoreTone(c.score)]?.main,
                  fontVariantNumeric: 'tabular-nums',
                })}
              >
                {c.score}%
              </Typography>
            </Stack>
            {c.areas.map((a) => (
              <ScoreBar key={a.area} label={a.area} score={a.score} />
            ))}
          </Stack>
        ))}
      </Box>
    </Paper>
  )
}

/** Repos × checks for one category: what passed, what is partial, what is missing, with the evidence. */
function Matrix({ report }: { report: Report }) {
  const [category, setCategory] = useState<ProposalCategoryKey>('operations')
  const [kind, setKind] = useState<RepoKindKey | 'all'>('all')
  const checks = report.checks.filter(
    (c) => c.category === category && (kind === 'all' || c.kinds.includes(kind)),
  )
  const repos = report.repos.filter(
    (r) => (kind === 'all' || r.kind === kind) && checks.some((c) => c.kinds.includes(r.kind)),
  )
  return (
    <Paper
      component="section"
      aria-labelledby="matrix-heading"
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="baseline"
        gap={2}
        flexWrap="wrap"
      >
        <Typography id="matrix-heading" variant="h2">
          Audit by repo
        </Typography>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={kind}
          aria-label="Repo kind"
          onChange={(_e, v: RepoKindKey | 'all' | null) => {
            if (v) setKind(v)
          }}
        >
          {KINDS.map((k) => (
            <ToggleButton key={k.key} value={k.key}>
              {k.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>
      <Tabs
        value={category}
        onChange={(_e, v: ProposalCategoryKey) => setCategory(v)}
        aria-label="Category"
        variant="scrollable"
        allowScrollButtonsMobile
      >
        {report.categories.map((c) => (
          <Tab key={c.category} value={c.category} label={c.label} />
        ))}
      </Tabs>
      {repos.length ? (
        <TableContainer>
          <Table
            size="small"
            aria-label={`${report.categories.find((c) => c.category === category)!.label} by repo`}
          >
            <TableHead>
              <TableRow>
                <TableCell>Repo</TableCell>
                {checks.map((c) => (
                  <TableCell
                    key={c.id}
                    align="center"
                    sx={{ fontSize: 12, lineHeight: 1.3, minWidth: 72 }}
                  >
                    {c.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {repos.map((r) => (
                <TableRow key={r.path}>
                  <TableCell component="th" scope="row">
                    <Typography
                      variant="body2"
                      sx={(t) => ({ fontFamily: monoFont(t), fontSize: 12 })}
                    >
                      {r.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" component="div">
                      {r.kind} · {r.score}%
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      component="div"
                      sx={(t) => ({ fontFamily: monoFont(t), fontSize: 11 })}
                    >
                      {r.ref}
                      {r.commit ? `@${r.commit.slice(0, 7)}` : ''}
                    </Typography>
                    {r.truncated && (
                      <Typography variant="caption" color="warning.main" component="div">
                        file cap reached: some files not read
                      </Typography>
                    )}
                  </TableCell>
                  {checks.map((c) => {
                    const result = r.checks.find((x) => x.id === c.id)
                    const exempt = r.exempt.find((x) => x.check === c.id)
                    return (
                      <TableCell key={c.id} align="center">
                        {result ? (
                          <CheckBadge
                            status={result.status}
                            label={`${r.name}, ${c.label}: ${CHECK_LABEL(result.status)}. ${result.evidence}`}
                          />
                        ) : exempt ? (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            title={`Exempt: ${exempt.reason}`}
                            aria-label={`${r.name}, ${c.label}: Exempt. ${exempt.reason}`}
                            role="img"
                          >
                            ⊘
                          </Typography>
                        ) : (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            aria-label="Not applicable"
                          >
                            —
                          </Typography>
                        )}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography color="text.secondary">
          No repos of this kind are checked in this category.
        </Typography>
      )}
      <Typography variant="caption" color="text.secondary">
        Hover or focus a square for the evidence. ✓ pass · ◐ partial · ✕ missing · — not applicable
        · ⊘ exempt.
      </Typography>
      <Exemptions report={report} checks={report.checks} kind={kind} />
    </Paper>
  )
}

/** Folders the audit left out (linked worktrees, second clones) and why. */
function Skipped({ report }: { report: Report }) {
  if (report.skipped.length === 0) return null
  return (
    <Paper
      component="section"
      aria-labelledby="skipped-heading"
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1 }}
    >
      <Typography id="skipped-heading" variant="h2">
        Skipped · {report.skipped.length}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Not audited: they are not repos of their own.
      </Typography>
      <Stack component="ul" gap={0.5} sx={{ m: 0, pl: 2.5 }}>
        {report.skipped.map((s) => (
          <Typography key={s.path} component="li" variant="body2">
            <Box component="span" sx={(t) => ({ fontFamily: monoFont(t), fontSize: 12 })}>
              {s.path}
            </Box>{' '}
            · {s.detail}
          </Typography>
        ))}
      </Stack>
    </Paper>
  )
}

/** Checks a repo exempts in `.audit.yaml`: left out of its score, listed here with the reason. */
function Exemptions({
  report,
  checks,
  kind,
}: {
  report: Report
  checks: Report['checks']
  kind: RepoKindKey | 'all'
}) {
  const rows = report.repos
    .filter((r) => kind === 'all' || r.kind === kind)
    .flatMap((r) =>
      r.exempt.map((e) => ({
        repo: r.name,
        check: checks.find((c) => c.id === e.check)?.label ?? e.check,
        reason: e.reason,
      })),
    )
  if (rows.length === 0) return null
  return (
    <Stack component="section" aria-labelledby="exempt-heading" gap={0.5}>
      <Typography id="exempt-heading" variant="subtitle2">
        Exempt checks · {rows.length}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Left out of the score; the repo's .audit.yaml gives the reason.
      </Typography>
      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
        {rows.map((x) => (
          <li key={`${x.repo}:${x.check}`}>
            <Typography variant="body2">
              <strong>{x.repo}</strong> · {x.check}: {x.reason}
            </Typography>
          </li>
        ))}
      </Box>
    </Stack>
  )
}

/** A whole proposal: scores, recommendations by priority, and the audit matrix. */
export function ProposalReport({ report, className }: ProposalReportProps) {
  return (
    <Stack gap={3} data-ui="proposal-report" className={className}>
      <Scores report={report} />
      <Stack component="section" aria-labelledby="recs-heading" gap={2}>
        <Stack gap={0.5}>
          <Eyebrow>Proposal</Eyebrow>
          <Typography id="recs-heading" variant="h2">
            Recommendations
          </Typography>
        </Stack>
        {report.recommendations.length === 0 && (
          <Typography color="text.secondary">Nothing to recommend: every check passes.</Typography>
        )}
        {PRIORITIES.map((p) => {
          const recs = report.recommendations.filter((r) => r.priority === p.key)
          return (
            recs.length > 0 && (
              <Stack key={p.key} gap={1.5}>
                <Typography variant="subtitle2" color="text.secondary">
                  {p.label} · {recs.length}
                </Typography>
                {recs.map((r) => (
                  <RecommendationCard key={r.id} rec={r} />
                ))}
              </Stack>
            )
          )
        })}
      </Stack>
      <Matrix report={report} />
      <Skipped report={report} />
    </Stack>
  )
}
