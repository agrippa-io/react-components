import React, { useState } from 'react'
import { Alert, Button, Link, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material'

import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { TonePill } from '../../../components/atoms/TonePill'
import { MERGE_STATE_TONE } from '../../labels'
import type { MergeEdgeItem, MergeEdgeRefItem, MergeEdgesSectionProps } from '../../types'
import { PILL_SX } from '../shared'

function NodeRef({ node }: { node: MergeEdgeRefItem }) {
  return (
    <Stack direction="row" gap={0.75} alignItems="center" component="span">
      {node.url ? (
        <Link href={node.url} target="_blank" rel="noreferrer">
          {node.label}
        </Link>
      ) : (
        <span>{node.label}</span>
      )}
      {node.state && (
        <TonePill
          sx={PILL_SX}
          tone={MERGE_STATE_TONE[node.state]}
          label={node.state.replace('_', ' ')}
        />
      )}
    </Stack>
  )
}

const labelOf = (ref: string) => ref.replace(/^agrippa-io\//, '')

/**
 * Step page, "Merge order": each of the step's PRs with its queue state and reason, the edges it
 * waits for and the PRs that wait for it, and a form to add an edge. Adding and removing are off,
 * saying why, when `deniedReason` is set. The graph drawing comes in as `graph`.
 */
export function MergeEdgesSection({
  prs,
  graph,
  deniedReason,
  pending = false,
  error,
  onAdd,
  onRemove,
  className,
}: MergeEdgesSectionProps) {
  const [pr, setPr] = useState('')
  const [target, setTarget] = useState('')
  if (!prs.length) return null
  const denied = deniedReason ?? null
  const dependent = pr || prs[0].ref
  const edgeRow = (e: MergeEdgeItem, removable: boolean) => (
    <Stack
      key={`${e.dependent}>${e.precondition}`}
      direction="row"
      gap={1}
      alignItems="center"
      flexWrap="wrap"
    >
      <NodeRef node={e.other} />
      <Typography variant="caption" color="text.secondary">
        {e.met ? 'met' : 'unmet'} · {e.source}
        {e.verified ? '' : ' · unverified'}
      </Typography>
      {removable && (
        <Tooltip title={denied ?? 'Remove this edge'}>
          <span>
            <Button
              size="small"
              color="inherit"
              disabled={!!denied || pending}
              aria-label={`Remove edge ${labelOf(e.dependent)} after ${labelOf(e.precondition)}`}
              onClick={() => onRemove(e.dependent, e.precondition)}
            >
              Remove
            </Button>
          </span>
        </Tooltip>
      )}
    </Stack>
  )
  return (
    <SectionPanel
      title="Merge order"
      aside="Which PRs merge only after which"
      className={className}
    >
      {graph}
      {prs.map((n) => (
        <Stack key={n.ref} gap={0.5} data-testid="merge-pr">
          <NodeRef node={n.self} />
          <Typography variant="caption" color="text.secondary">
            {n.reason}
          </Typography>
          {n.waits.length > 0 && <Typography variant="caption">Merges after</Typography>}
          {n.waits.map((e) => edgeRow(e, true))}
          {n.holds.length > 0 && <Typography variant="caption">Holds back</Typography>}
          {n.holds.map((e) => edgeRow(e, false))}
        </Stack>
      ))}
      {error && <Alert severity="error">{error}</Alert>}
      <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
        <TextField
          select
          size="small"
          label="PR"
          value={dependent}
          onChange={(e) => setPr(e.target.value)}
          disabled={!!denied}
        >
          {prs.map((n) => (
            <MenuItem key={n.ref} value={n.ref}>
              {labelOf(n.ref)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          label="Merges after"
          placeholder="owner/repo#n or @scope/pkg@1.2.0"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          disabled={!!denied}
          sx={{ minWidth: 280 }}
        />
        <Tooltip title={denied ?? 'Add the edge'}>
          <span>
            <Button
              size="small"
              variant="outlined"
              disabled={!!denied || !target.trim() || pending}
              onClick={() => {
                void Promise.resolve(onAdd(dependent, target.trim())).then(
                  () => setTarget(''),
                  () => undefined,
                )
              }}
            >
              Add edge
            </Button>
          </span>
        </Tooltip>
      </Stack>
    </SectionPanel>
  )
}
