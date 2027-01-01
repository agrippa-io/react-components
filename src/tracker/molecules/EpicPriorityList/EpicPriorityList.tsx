import React from 'react'
import {
  Alert,
  Box,
  Button,
  IconButton,
  LinearProgress,
  Stack,
  SvgIcon,
  Tooltip,
  Typography,
} from '@mui/material'
import { Fragment, useState, type DragEvent, type KeyboardEvent } from 'react'
import type { EpicPriorityLayout, EpicPriorityListProps } from '../../types/groupA'
import { accentColor, monoFont, TrackerStatusPill } from '../shared'
import {
  deleteStage,
  dropOn,
  insertStage,
  moveToStage,
  stageRange,
  stageRefusal,
  stepEpic,
} from './epicPriority'

const HandleIcon = () => (
  <SvgIcon aria-hidden sx={{ fontSize: 18 }}>
    <path d="M9 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm6 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM9 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm6 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm-6 6a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm6 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" />
  </SvgIcon>
)

const DeleteIcon = () => (
  <SvgIcon aria-hidden sx={{ fontSize: 16 }}>
    <path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
  </SvgIcon>
)

type Target = { kind: 'row'; key: string } | { kind: 'stage'; stage: number }

/**
 * The open epics in stages, in the order the runner starts their queued step
 * sessions: an earlier stage first, then the order within a stage. Drag an epic
 * onto another to take its place, or onto a stage's header to put it last in
 * that stage (on a row's handle, the arrow keys move it one place, across
 * stage edges too). An epic only moves within the epic graph: while one is
 * dragged, the stages it can't sit in are dimmed and refuse the drop (it would
 * sit before or with an epic it builds on, or with or after one that builds on
 * it). People can insert a stage before any stage or at the end, and delete an
 * empty one.
 */
export function EpicPriorityList({
  entries,
  layout,
  onReorder,
  deniedReason = null,
  saving = false,
  error = null,
  onDismissError,
  className,
}: EpicPriorityListProps) {
  const [dragging, setDragging] = useState<string | null>(null)
  const [over, setOver] = useState<Target | null>(null)
  const [refusal, setRefusal] = useState<string | null>(null)
  const disabled = !!deniedReason
  if (!entries || !layout)
    return (
      <Typography sx={{ p: 2 }} color="text.secondary">
        Loading epics…
      </Typography>
    )
  if (!entries.length)
    return (
      <Typography sx={{ p: 2 }} color="text.secondary">
        No open epics
      </Typography>
    )

  const byKey = new Map(entries.map((e) => [e.key, e]))
  const range = dragging ? stageRange(entries, dragging) : undefined
  const allowed = (stage: number) => !!range && stage >= range.lo && stage <= range.hi
  const end = () => {
    setDragging(null)
    setOver(null)
  }
  const apply = (next: EpicPriorityLayout | null, why: () => string | null) => {
    if (next) {
      setRefusal(null)
      onReorder(next)
    } else {
      setRefusal(why())
    }
  }
  const onKey = (e: KeyboardEvent, key: string) => {
    const dir = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
    // The handle is disabled without access, so a key press means it may move.
    if (!dir) return
    e.preventDefault()
    const r = stepEpic(layout, entries, key, dir)
    if ('layout' in r) apply(r.layout, () => null)
    else setRefusal(r.refusal)
  }
  const dragOver = (target: Target, stage: number) => (e: DragEvent) => {
    if (!dragging) return
    if (allowed(stage)) {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
    } else {
      e.dataTransfer.dropEffect = 'none'
    }
    if (JSON.stringify(over) !== JSON.stringify(target)) setOver(target)
  }
  const drop = (target: Target, stage: number) => (e: DragEvent) => {
    if (!dragging) return
    e.preventDefault()
    const key = dragging
    apply(
      target.kind === 'row'
        ? dropOn(layout, entries, key, target.key)
        : moveToStage(layout, entries, key, stage),
      () => stageRefusal(entries, key, stage),
    )
    end()
  }
  const isOver = (t: Target) => JSON.stringify(over) === JSON.stringify(t)

  const insertButton = (at: number, label: string) => (
    <Box
      component="li"
      sx={{ listStyle: 'none', px: 1, py: 0.25, borderTop: 1, borderColor: 'divider' }}
    >
      <Button
        size="small"
        disabled={disabled}
        onClick={() => apply(insertStage(layout, at), () => null)}
        sx={{ fontSize: 11, textTransform: 'none', py: 0 }}
      >
        {label}
      </Button>
    </Box>
  )

  return (
    <Box className={className}>
      {saving && <LinearProgress aria-label="Saving the epic order" sx={{ height: 2 }} />}
      {error && (
        <Alert
          severity="error"
          onClose={onDismissError}
          sx={{ m: 1 }}
        >{`The epic order was not saved: ${error}`}</Alert>
      )}
      <Typography
        variant="caption"
        color="text.secondary"
        component="p"
        sx={{ px: 2, pt: 1, pb: 0.5, m: 0 }}
      >
        {deniedReason ??
          "The runner starts an earlier stage's epics first, then by the order in a stage. Drag an epic onto another, or onto a stage; an epic stays in a later stage than the epics it builds on."}
      </Typography>
      {refusal && (
        <Box
          role="alert"
          data-testid="reorder-refusal"
          sx={{ px: 2, fontSize: 12, color: 'warning.main' }}
        >
          {refusal}
        </Box>
      )}
      <Box component="ol" aria-label="Epic order" sx={{ m: 0, p: 0 }}>
        {layout.map((keys, i) => {
          const stage = i + 1
          const stageTarget: Target = { kind: 'stage', stage }
          const stageDimmed = dragging !== null && !allowed(stage)
          return (
            <Fragment key={stage}>
              {insertButton(stage, `+ Insert a stage before stage ${stage}`)}
              <Stack
                component="li"
                direction="row"
                alignItems="center"
                gap={1}
                data-testid="epic-stage"
                data-stage={stage}
                data-dimmed={stageDimmed || undefined}
                aria-label={`Stage ${stage}: ${keys.length ? `${keys.length} epic${keys.length === 1 ? '' : 's'}` : 'empty'}`}
                onDragOver={dragOver(stageTarget, stage)}
                onDragLeave={() =>
                  setOver((o) => (JSON.stringify(o) === JSON.stringify(stageTarget) ? null : o))
                }
                onDrop={drop(stageTarget, stage)}
                sx={{
                  px: 1.5,
                  py: 0.5,
                  listStyle: 'none',
                  bgcolor: 'action.hover',
                  opacity: stageDimmed ? 0.4 : 1,
                  boxShadow: (t) =>
                    isOver(stageTarget) && dragging ? `inset 0 -2px 0 ${accentColor(t)}` : 'none',
                }}
              >
                <Typography
                  sx={{ flex: 1, fontSize: 12, fontWeight: 600, fontFamily: (t) => monoFont(t) }}
                >
                  {`Stage ${stage}`}
                  <Box component="span" sx={{ ml: 1, fontWeight: 400, color: 'text.secondary' }}>
                    {keys.length ? '' : 'empty: drop an epic here'}
                  </Box>
                </Typography>
                {!keys.length && (
                  <Tooltip title={disabled ? deniedReason : `Delete stage ${stage}`}>
                    <Box component="span">
                      <IconButton
                        size="small"
                        aria-label={`Delete stage ${stage}`}
                        disabled={disabled}
                        onClick={() => apply(deleteStage(layout, stage), () => null)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Tooltip>
                )}
              </Stack>
              {keys.map((key) => {
                const entry = byKey.get(key)!
                const rowTarget: Target = { kind: 'row', key }
                const dimmed = dragging !== null && key !== dragging && !allowed(stage)
                const waits = entry.blockers.length ? `after ${entry.blockers.join(', ')}` : null
                return (
                  <Stack
                    key={key}
                    component="li"
                    direction="row"
                    alignItems="center"
                    gap={1}
                    draggable={!disabled}
                    data-testid="epic-priority-row"
                    data-key={key}
                    data-dimmed={dimmed || undefined}
                    aria-label={`${entry.rank}. ${key}: ${entry.title}, stage ${stage}${waits ? `, ${waits}` : ''}`}
                    onDragStart={(e: DragEvent) => {
                      e.dataTransfer.effectAllowed = 'move'
                      e.dataTransfer.setData('text/plain', key)
                      setDragging(key)
                      setRefusal(null)
                    }}
                    onDragEnd={end}
                    onDragOver={dragOver(rowTarget, stage)}
                    onDragLeave={() =>
                      setOver((o) => (JSON.stringify(o) === JSON.stringify(rowTarget) ? null : o))
                    }
                    onDrop={drop(rowTarget, stage)}
                    sx={{
                      px: 1,
                      py: 0.75,
                      listStyle: 'none',
                      borderTop: 1,
                      borderColor: 'divider',
                      position: 'relative',
                      cursor: disabled ? 'default' : 'grab',
                      opacity: dimmed ? 0.4 : key === dragging ? 0.6 : 1,
                      bgcolor: key === dragging ? 'action.selected' : undefined,
                      boxShadow: (t) =>
                        isOver(rowTarget) && dragging !== null && key !== dragging
                          ? `inset 0 2px 0 ${accentColor(t)}`
                          : 'none',
                    }}
                  >
                    <Tooltip
                      title={disabled ? deniedReason : 'Drag, or focus and use ↑ ↓'}
                      enterDelay={600}
                      placement="right"
                    >
                      {/* A span, so the reason still shows on a disabled handle. */}
                      <Box component="span" sx={{ display: 'inline-flex' }}>
                        <Box
                          component="button"
                          type="button"
                          aria-label={`Move ${key}`}
                          aria-describedby="epic-order-help"
                          disabled={disabled}
                          onKeyDown={(e: KeyboardEvent) => onKey(e, key)}
                          sx={{
                            display: 'inline-flex',
                            border: 0,
                            p: 0.25,
                            borderRadius: 1,
                            bgcolor: 'transparent',
                            color: 'text.secondary',
                            cursor: 'inherit',
                            '&:focus-visible': { outline: (t) => `2px solid ${accentColor(t)}` },
                          }}
                        >
                          <HandleIcon />
                        </Box>
                      </Box>
                    </Tooltip>
                    <Typography
                      sx={{
                        width: 22,
                        textAlign: 'right',
                        fontVariantNumeric: 'tabular-nums',
                        fontSize: 12,
                        color: 'text.secondary',
                      }}
                    >
                      {entry.rank}
                    </Typography>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography noWrap sx={{ fontSize: 13 }}>
                        <Box
                          component="span"
                          sx={{ fontFamily: (t) => monoFont(t), fontWeight: 600 }}
                        >
                          {key}
                        </Box>
                        <Box component="span" sx={{ ml: 0.75, color: 'text.secondary' }}>
                          {entry.title}
                        </Box>
                      </Typography>
                      {waits && (
                        <Typography variant="caption" color="text.secondary" component="div" noWrap>
                          {waits}
                        </Typography>
                      )}
                    </Box>
                    <TrackerStatusPill status={entry.status} />
                  </Stack>
                )
              })}
            </Fragment>
          )
        })}
        {insertButton(layout.length + 1, '+ Add a stage at the end')}
      </Box>
      <Box id="epic-order-help" sx={{ display: 'none' }}>
        Arrow up and down move the epic one place, into the next stage at a stage&apos;s edge,
        within the epics it builds on.
      </Box>
    </Box>
  )
}
