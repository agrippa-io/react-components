import React, {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'
import { Box, Stack, Typography, useTheme } from '@mui/material'

import { JOB_STATE_LABEL } from '../../labels'
import { TrackerLink } from '../../molecules/shared'
import type {
  RunGraphColumnItem,
  RunGraphEdgeItem,
  RunGraphEpicModel,
  RunGraphJobItem,
  RunGraphProps,
  RunGraphSliceItem,
} from '../../types'
import { LabelPill, mono, tk } from '../shared'

/** "attempt 2" once a job has been retried. */
const attempts = (job: RunGraphJobItem) => (job.attempts > 1 ? `attempt ${job.attempts}` : null)

/** The line that says most about a job right now: its error once failed, else its latest log line. */
const lastWord = (job: RunGraphJobItem) =>
  (job.state === 'failed' && job.error) || job.lastLogLine || null

/** Which run the graph draws and which job's detail is open: job keys link to `?job=<id>`. */
interface Selection {
  runId: string
  selectedJobId?: string
}

/** A link that opens the job's detail (`/runs/<run>?job=<job id>`). */
function JobLink({
  job,
  runId,
  label,
  children,
}: {
  job: RunGraphJobItem
  runId: string
  label: string
  children: ReactNode
}) {
  return (
    <TrackerLink
      to={`/runs/${runId}?job=${encodeURIComponent(job.id)}`}
      aria-label={label}
      color="inherit"
      underline="hover"
    >
      {children}
    </TrackerLink>
  )
}

const selectedSx = (selected: boolean) =>
  selected ? { bgcolor: 'action.selected', mx: -0.75, px: 0.75, borderRadius: 1 } : {}

function StepRow({ job, runId, selectedJobId }: { job: RunGraphJobItem } & Selection) {
  const note = lastWord(job)
  const selected = job.id === selectedJobId
  return (
    <Box
      component="li"
      aria-label={`Step ${job.itemKey}`}
      aria-current={selected || undefined}
      data-state={job.state}
      sx={{
        listStyle: 'none',
        py: 0.75,
        borderTop: 1,
        borderColor: 'divider',
        ...selectedSx(selected),
      }}
    >
      <Stack direction="row" gap={1} alignItems="center" justifyContent="space-between">
        <Typography component="span" sx={{ ...mono, fontSize: 13, fontWeight: 600 }}>
          <JobLink job={job} runId={runId} label={`Open step ${job.itemKey}`}>
            {job.itemKey}
          </JobLink>
        </Typography>
        <Stack direction="row" gap={0.75} alignItems="center">
          {attempts(job) && (
            <Typography component="span" variant="caption" color="text.secondary">
              {attempts(job)}
            </Typography>
          )}
          <LabelPill map={JOB_STATE_LABEL} state={job.state} />
        </Stack>
      </Stack>
      {note && (
        <Typography
          variant="caption"
          color={job.state === 'failed' ? 'error' : 'text.secondary'}
          title={note}
          sx={{
            ...mono,
            display: 'block',
            mt: 0.25,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {note}
        </Typography>
      )}
    </Box>
  )
}

function SliceCard({
  slice,
  epicKey,
  runId,
  selectedJobId,
}: { slice: RunGraphSliceItem; epicKey: string } & Selection) {
  const tone = JOB_STATE_LABEL[slice.state].tone
  const stage = slice.stageJob
  const ghost = !slice.queued
  return (
    <Box
      component="article"
      aria-label={`Slice ${slice.sliceKey}${ghost ? ' (not queued yet)' : ''}`}
      data-slice={slice.sliceKey}
      data-state={ghost ? undefined : slice.state}
      data-ghost={ghost || undefined}
      sx={(t) => ({
        position: 'relative',
        zIndex: 1,
        width: 240,
        bgcolor: 'background.paper',
        borderRadius: 2,
        px: 1.5,
        py: 1.25,
        ...(ghost
          ? {
              border: `1px dashed ${tk(t).line.default}`,
              borderLeft: `5px dashed ${tk(t).line.default}`,
              opacity: 0.6,
            }
          : {
              border: `1px solid ${tk(t).line.default}`,
              borderLeft: `5px solid ${tk(t).status[tone].main}`,
            }),
      })}
    >
      <Stack direction="row" gap={1} alignItems="center" justifyContent="space-between">
        <Typography component="h4" sx={{ ...mono, fontSize: 14, fontWeight: 600 }}>
          <TrackerLink
            to={`/stages/${epicKey}:${slice.sliceKey}`}
            aria-label={`Open stage ${slice.sliceKey}`}
            color="inherit"
            underline="hover"
          >
            {slice.sliceKey}
          </TrackerLink>
        </Typography>
        {ghost ? (
          <Typography
            component="span"
            variant="caption"
            color="text.secondary"
            sx={{ fontStyle: 'italic' }}
          >
            not queued yet
          </Typography>
        ) : (
          <LabelPill map={JOB_STATE_LABEL} state={slice.state} />
        )}
      </Stack>
      {slice.title && (
        <Typography variant="body2" color="text.secondary">
          {slice.title}
        </Typography>
      )}
      {slice.after.length > 0 && (
        <Typography variant="caption" color="text.secondary" display="block" sx={mono}>
          after {slice.after.join(', ')}
        </Typography>
      )}
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.25 }}>
        {ghost ? (
          'no jobs yet: starts once the run reaches it'
        ) : stage ? (
          <Box
            component="span"
            aria-current={stage.id === selectedJobId || undefined}
            sx={selectedSx(stage.id === selectedJobId)}
          >
            <JobLink job={stage} runId={runId} label={`Open the stage shell of ${slice.sliceKey}`}>
              {['stage shell', attempts(stage), stage.state === 'failed' && stage.error]
                .filter(Boolean)
                .join(' · ')}
            </JobLink>
          </Box>
        ) : (
          'no stage shell yet'
        )}
      </Typography>
      {slice.steps.length > 0 && (
        <Box component="ul" aria-label={`Steps of ${slice.sliceKey}`} sx={{ m: 0, mt: 1, p: 0 }}>
          {slice.steps.map((j) => (
            <StepRow key={j.id} job={j} runId={runId} selectedJobId={selectedJobId} />
          ))}
        </Box>
      )}
    </Box>
  )
}

function Column({
  column,
  epicKey,
  runId,
  selectedJobId,
}: { column: RunGraphColumnItem; epicKey: string } & Selection) {
  const label = column.stage === null ? 'Not in the work graph' : `Stage ${column.stage}`
  return (
    <Stack component="li" gap={1} aria-label={label} sx={{ listStyle: 'none', flexShrink: 0 }}>
      <Box>
        <Typography sx={{ ...mono, fontSize: 12, fontWeight: 600 }}>{label}</Typography>
        {column.mode && (
          <Typography variant="caption" color="text.secondary">
            {column.mode}
          </Typography>
        )}
      </Box>
      {column.slices.map((s) => (
        <SliceCard
          key={s.sliceKey}
          slice={s}
          epicKey={epicKey}
          runId={runId}
          selectedJobId={selectedJobId}
        />
      ))}
    </Stack>
  )
}

/** A drawn edge: a curve from the prerequisite card's right side to the waiting card's left side. */
interface EdgePath extends RunGraphEdgeItem {
  d: string
  /** Either end is a ghost card (nothing queued there yet). */
  ghost: boolean
}

/**
 * Where `edges` run between the cards rendered in `box` (`[data-slice]`),
 * re-measured when the box resizes. Empty until measured (and in jsdom, where
 * nothing has a size, every curve collapses to a point).
 */
function useEdgePaths(
  box: RefObject<HTMLElement | null>,
  edges: RunGraphEdgeItem[],
): { paths: EdgePath[]; width: number; height: number } {
  const [drawn, setDrawn] = useState<{ paths: EdgePath[]; width: number; height: number }>({
    paths: [],
    width: 0,
    height: 0,
  })
  useLayoutEffect(() => {
    const el = box.current
    if (!el || !edges.length) {
      setDrawn({ paths: [], width: 0, height: 0 })
      return
    }
    const measure = () => {
      const origin = el.getBoundingClientRect()
      const card = (k: string) => el.querySelector<HTMLElement>(`[data-slice="${CSS.escape(k)}"]`)
      const paths = edges.flatMap((e) => {
        const a = card(e.from)
        const b = card(e.to)
        if (!a || !b) return []
        const ra = a.getBoundingClientRect()
        const rb = b.getBoundingClientRect()
        const x1 = ra.right - origin.left
        const y1 = ra.top - origin.top + Math.min(ra.height / 2, 24)
        const x2 = rb.left - origin.left
        const y2 = rb.top - origin.top + Math.min(rb.height / 2, 24)
        const dx = Math.max(16, (x2 - x1) / 2)
        return [
          {
            ...e,
            d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
            ghost: a.dataset.ghost === 'true' || b.dataset.ghost === 'true',
          },
        ]
      })
      setDrawn({ paths, width: el.scrollWidth, height: el.scrollHeight })
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    el.querySelectorAll('[data-slice]').forEach((c) => observer.observe(c))
    return () => observer.disconnect()
  }, [box, edges])
  return drawn
}

/** One epic's stage columns with the work graph's slice edges drawn behind the cards. */
function EpicColumns({ graph, runId, selectedJobId }: { graph: RunGraphEpicModel } & Selection) {
  const t = useTheme()
  const arrow = useId()
  const box = useRef<HTMLDivElement>(null)
  const { paths, width, height } = useEdgePaths(box, graph.edges)
  return (
    <Box sx={{ overflowX: 'auto', pb: 1 }}>
      <Box ref={box} sx={{ position: 'relative', width: 'max-content', minWidth: '100%' }}>
        {graph.edges.length > 0 && (
          <svg
            aria-hidden
            data-edges={graph.edges.length}
            width={width}
            height={height}
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 0,
              overflow: 'visible',
            }}
          >
            <defs>
              <marker
                id={arrow}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill={tk(t).text.muted} />
              </marker>
            </defs>
            {paths.map((p) => (
              <path
                key={`${p.from}-${p.to}`}
                data-edge={`${p.from}->${p.to}`}
                d={p.d}
                fill="none"
                stroke={tk(t).text.muted}
                strokeWidth={1.5}
                strokeDasharray={p.ghost ? '5 4' : undefined}
                opacity={p.ghost ? 0.6 : 0.85}
                markerEnd={`url(#${arrow})`}
              />
            ))}
          </svg>
        )}
        <Box component="ol" sx={{ display: 'flex', alignItems: 'flex-start', gap: 6, m: 0, p: 0 }}>
          {graph.columns.map((c) => (
            <Column
              key={c.stage ?? 'rest'}
              column={c}
              epicKey={graph.epicKey}
              runId={runId}
              selectedJobId={selectedJobId}
            />
          ))}
        </Box>
      </Box>
    </Box>
  )
}

/**
 * A run's jobs as a graph: per epic, the stages of its work graph left to
 * right (stages run in order, slices in a stage in parallel), each slice a
 * card with its stage shell and its step shells, coloured by job state.
 * Open slices the run hasn't queued yet are dimmed ghost cards, and the work
 * graph's slice edges are drawn between the cards.
 * Each job links to its detail (`?job=<id>`); the open one is highlighted.
 * A slice's key links to its stage's details.
 */
export function RunGraph({ graphs, runId, selectedJobId, className }: RunGraphProps) {
  return (
    <Stack gap={3} className={className}>
      {graphs.map((g) => (
        <Stack key={g.epicKey} component="section" aria-label={`Jobs for ${g.epicKey}`} gap={1.5}>
          <Typography variant="h3" sx={{ fontSize: 18 }}>
            <TrackerLink to={`/epics/${g.epicKey}`} underline="always">
              {g.epicKey}
            </TrackerLink>
          </Typography>
          {g.columns.length ? (
            <EpicColumns graph={g} runId={runId} selectedJobId={selectedJobId} />
          ) : (
            <Typography color="text.secondary">No jobs for this epic yet.</Typography>
          )}
        </Stack>
      ))}
    </Stack>
  )
}
