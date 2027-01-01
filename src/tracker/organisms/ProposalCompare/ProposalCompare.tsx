import React from 'react'
import {
  Alert,
  Chip,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import { formatDateTime } from '../../format'
import type { ProposalCompareProps, ProposalDiffViewProps } from '../../types'

const signed = (n: number) => (n > 0 ? `+${n}` : String(n))
const arrow = (from: number | null, to: number | null) => `${from ?? '–'}% → ${to ?? '–'}%`

/** `+12` in green, `-3` in red, `0` plain. */
function Change({ value }: { value: number }) {
  const color = value > 0 ? 'success' : value < 0 ? 'error' : 'default'
  return (
    <Chip
      size="small"
      variant="outlined"
      color={color}
      label={signed(value)}
      aria-label={`change ${signed(value)}`}
    />
  )
}

interface RowProps {
  label: string
  from: number | null
  to: number | null
  change: number
  indent?: boolean
}

function Row({ label, from, to, change, indent = false }: RowProps) {
  return (
    <Stack direction="row" alignItems="center" gap={1.5} sx={{ pl: indent ? 3 : 0 }}>
      <Typography variant="body2" fontWeight={indent ? 400 : 600} sx={{ flex: 1 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {arrow(from, to)}
      </Typography>
      {from !== null && to !== null ? (
        <Change value={change} />
      ) : (
        <Chip size="small" variant="outlined" label={from === null ? 'new' : 'gone'} />
      )}
    </Stack>
  )
}

/** What changed between two proposals: scores by category and area, recommendations, and each repo's check changes. */
export function ProposalDiffView({ diff, className }: ProposalDiffViewProps) {
  return (
    <Stack gap={2} aria-label="Changes" data-ui="proposal-diff" className={className}>
      <Row label="Overall" from={diff.score.from} to={diff.score.to} change={diff.score.change} />
      {diff.categories.map((c) => (
        <Stack key={c.category} gap={0.5}>
          <Row label={c.label} from={c.from} to={c.to} change={c.change} />
          {c.areas
            .filter((a) => a.from !== a.to)
            .map((a) => (
              <Row key={a.area} indent label={a.area} from={a.from} to={a.to} change={a.change} />
            ))}
        </Stack>
      ))}
      <Typography variant="body2">
        Recommendations {diff.recommendations.from} → {diff.recommendations.to} (
        {diff.recommendations.added} new, {diff.recommendations.removed} gone)
      </Typography>
      {diff.reposAdded.length > 0 && (
        <Typography variant="body2">Repos added: {diff.reposAdded.join(', ')}</Typography>
      )}
      {diff.reposRemoved.length > 0 && (
        <Typography variant="body2">Repos removed: {diff.reposRemoved.join(', ')}</Typography>
      )}
      <Typography variant="h3">
        {diff.repos.length ? `Repos changed (${diff.repos.length})` : 'No repo changed'}
      </Typography>
      {diff.repos.map((r) => (
        <Stack key={r.name} gap={0.25}>
          <Row label={`${r.name} · ${r.kind}`} from={r.from} to={r.to} change={r.change} />
          {r.checks.map((c) => (
            <Typography key={c.id} variant="caption" color="text.secondary" sx={{ pl: 3 }}>
              {c.label}: {c.from} → {c.to}
            </Typography>
          ))}
        </Stack>
      ))}
    </Stack>
  )
}

/**
 * Which of two proposals is the baseline: the earlier one, so a positive change is an improvement
 * whichever the page shows. `to` is null until another proposal is chosen. The container uses it
 * to ask for the diff.
 */
export function orderComparison(
  current: { id: string; createdAt: string },
  other: { id: string; createdAt: string } | null,
): { fromId: string; toId: string | null; otherIsEarlier: boolean } {
  const otherIsEarlier =
    other !== null && Date.parse(other.createdAt) <= Date.parse(current.createdAt)
  if (other === null) return { fromId: current.id, toId: null, otherIsEarlier }
  return otherIsEarlier
    ? { fromId: other.id, toId: current.id, otherIsEarlier }
    : { fromId: current.id, toId: other.id, otherIsEarlier }
}

/** "Compare with": pick another finished proposal and see what changed between the two. */
export function ProposalCompare({
  current,
  proposals,
  otherId,
  onOtherChange,
  diff,
  loading,
  error,
  className,
}: ProposalCompareProps) {
  const options = proposals.filter((p) => p.status === 'done' && p.id !== current.id)
  const other = options.find((p) => p.id === otherId) ?? null
  if (!options.length) return null
  const { otherIsEarlier } = orderComparison(current, other)
  return (
    <Paper
      component="section"
      aria-labelledby="compare-heading"
      data-ui="proposal-compare"
      className={className}
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <Typography id="compare-heading" variant="h2">
        Compare with
      </Typography>
      <TextField
        select
        size="small"
        label="Compare with"
        value={otherId}
        onChange={(e) => onOtherChange(e.target.value)}
        sx={{ maxWidth: 420 }}
      >
        <MenuItem value="">None</MenuItem>
        {options.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {formatDateTime(p.createdAt)} · {p.score}%
          </MenuItem>
        ))}
      </TextField>
      {other && (
        <Typography variant="body2" color="text.secondary">
          From {formatDateTime(otherIsEarlier ? other.createdAt : current.createdAt)} to{' '}
          {formatDateTime(otherIsEarlier ? current.createdAt : other.createdAt)}
        </Typography>
      )}
      {other && loading && (
        <Stack alignItems="center" py={6}>
          <CircularProgress aria-label="Loading" />
        </Stack>
      )}
      {other && !loading && error && (
        <Alert severity="error">Could not reach the Epic Tracker API: {error}</Alert>
      )}
      {other && diff && <ProposalDiffView diff={diff} />}
    </Paper>
  )
}
