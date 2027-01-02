import React, {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import { Box, Stack, Typography, useTheme, type Theme } from '@mui/material'

import { Eyebrow } from '../../../components/atoms/Eyebrow'
import { SvgLink } from '../../../components/atoms/SvgLink'
import {
  accentColor,
  condensedFont,
  lineColor,
  monoFont,
  mutedColor,
  pageColor,
  statusTone,
} from '../../molecules/shared'
import type {
  StatusKey,
  ToneKey,
  WorkGraphActivityModel,
  WorkGraphMetricsModel,
  WorkGraphProps,
  WorkGraphSignalItem,
  WorkGraphSignalKind,
} from '../../types'
import { LAYOUT, layoutGraph } from './layout'
import { metricFigures, metricTallies } from './metrics'
import { deleteStage, dropOn, insertStage, moveToStage, stageRange, stageRefusal } from './reorder'

/** The graph's colours, all from the theme's tokens. */
const colors = (t: Theme) => ({
  line: lineColor(t),
  accent: accentColor(t),
  bg: pageColor(t),
  fg: t.palette.text.primary,
  muted: mutedColor(t),
  mono: monoFont(t),
  condensed: condensedFont(t),
  status: (tone: string) => statusTone(t, tone),
})

const TONE: Record<StatusKey, ToneKey> = {
  done: 'done',
  in_progress: 'wip',
  in_review: 'review',
  planned: 'plan',
  left_out: 'out',
  blocked: 'blocked',
}
const LABEL: Record<StatusKey, string> = {
  done: 'done',
  in_progress: 'in progress',
  in_review: 'in review',
  planned: 'planned',
  left_out: 'left out',
  blocked: 'blocked',
}

/** Cut a title to fit one line of the node box. */
const clip = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text

type Tone = ToneKey

/** Each signal's tone and the line the card shows for it. */
const SIGNAL: Record<
  WorkGraphSignalKind,
  { tone: Tone; text: (s: WorkGraphSignalItem) => string }
> = {
  needs_input: {
    tone: 'blocked',
    text: (s) => `needs input${s.steps.length ? ` · ${s.steps.join(', ')}` : ''}`,
  },
  awaiting_merge: { tone: 'review', text: (s) => `awaiting PR merge · ${s.steps.join(', ')}` },
  working: {
    tone: 'done',
    text: (s) => `${s.sessions} session${s.sessions === 1 ? '' : 's'} working`,
  },
  idle: { tone: 'wip', text: () => 'idle · no active session' },
}

/** The signal in words, for the tooltip and the screen-reader list. */
const signalText = (s: WorkGraphSignalItem) => SIGNAL[s.kind].text(s)

const progressText = (p: NonNullable<WorkGraphActivityModel['progress']>) =>
  [
    `${p.closed} of ${p.total} step${p.total === 1 ? '' : 's'} closed`,
    p.inProgress && `${p.inProgress} in progress`,
    p.blocked && `${p.blocked} blocked`,
  ]
    .filter(Boolean)
    .join(', ')

/** The figures in words: "62.5% progress, estimate 4h, left 1h 30m, elapsed 2h, criteria 6 of 8". */
const metricsText = (m: WorkGraphMetricsModel) =>
  [
    ...metricFigures(m).map((f) =>
      f.label === 'Progress'
        ? `${f.value} progress`
        : `${f.label.toLowerCase()} ${f.value.toLowerCase()}`,
    ),
    ...metricTallies(m)
      .filter((x) => x.total)
      .map(
        (x) =>
          `${x.label.toLowerCase()} ${x.done} of ${x.total}${x.failing ? ` (${x.failing} failing)` : ''}`,
      ),
  ].join(', ')

/** The card's extra lines and its tooltip / list text. */
function describe(a: WorkGraphActivityModel | undefined): string {
  return [
    a?.signal && signalText(a.signal),
    a?.progress && progressText(a.progress),
    a?.metrics && metricsText(a.metrics),
  ]
    .filter(Boolean)
    .join(', ')
}

/** A card with the stage page's figures: its height, least width, and where its rows sit (from the card's top). */
const DETAIL = {
  height: 196,
  minWidth: 196,
  /** Label and value baselines of the two rows of figures. */
  figureRows: [
    [80, 95],
    [112, 127],
  ],
  bar: 138,
  /** Baseline of the first done-of-total row, and the step to the next. */
  tally: 160,
  tallyStep: 13,
  /** Where a tally's bar starts, after its label, and the room its count takes on the right. */
  tallyBar: 50,
  tallyCount: 62,
} as const

/** Pixels a press moves before it is a drag (less is a click). */
const DRAG_THRESHOLD = 5

interface Drag {
  key: string
  pointerId: number
  x0: number
  y0: number
  dx: number
  dy: number
  moved: boolean
  /** The node under the pointer (not the dragged one), else the stage column under it, if any. */
  target: DropTarget | null
}

type DropTarget = { node: string; stage: number } | { node: null; stage: number }

/** Room left and right of the columns for the insert-stage buttons, when stages can be edited. */
const INSET = 24

const hit = (
  layout: ReturnType<typeof layoutGraph>,
  h: number,
  x: number,
  y: number,
  skip: string,
): DropTarget | null => {
  const w = layout.nodeWidth
  const node = layout.nodes.find(
    (n) => n.key !== skip && x >= n.x && x <= n.x + w && y >= n.y && y <= n.y + h,
  )
  if (node) return { node: node.key, stage: node.stage }
  const column = layout.stages.find((s) => x >= s.x - 8 && x <= s.x + s.width + 8)
  return column ? { node: null, stage: column.stage } : null
}

/** A small round SVG button (insert / delete a stage), keyboard-operable. */
interface SvgButtonProps {
  x: number
  y: number
  label: string
  glyph: string
  disabled: boolean
  onPress: () => void
  color: string | undefined
  bg: string | undefined
  testId: string
}

function SvgButton({ x, y, label, glyph, disabled, onPress, color, bg, testId }: SvgButtonProps) {
  return (
    <g
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-testid={testId}
      onClick={() => !disabled && onPress()}
      onKeyDown={(e) => {
        if (disabled || (e.key !== 'Enter' && e.key !== ' ')) return
        e.preventDefault()
        onPress()
      }}
      style={{ cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.4 : 1 }}
    >
      <title>{label}</title>
      <circle cx={x} cy={y} r={9} fill={bg} stroke={color} strokeWidth={1.25} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={13} fontWeight={700} fill={color}>
        {glyph}
      </text>
    </g>
  )
}

/**
 * The order of work: slices as vertices, dependencies as edges, laid out left
 * to right in stages. A stage's slices can run in parallel; stages run in
 * order. Slices that can start now are outlined. A text list of the stages
 * follows the drawing for screen readers. With `nodeHref`, each node is a
 * link to the detail view of what it stands for. With `activity`, each card
 * shows a bar of its steps (closed, then in progress, then blocked, in the
 * stage page's status colours) and what is going on in it (needs input,
 * awaiting a PR merge, sessions working, or idle). Where the activity has
 * `metrics`, the cards are taller and also show the stage page's figures:
 * progress, estimate, time left and elapsed (amber once it passes the
 * estimate), and criteria, changes and tests as done-of-total bars. With `reorder`, the stages
 * are the person's to arrange: each card carries its place in the order and
 * can be dragged onto another card (to take its place) or onto a stage column
 * (to go last in it); while dragging, the stages it may not sit in (the epics
 * it builds on stay in earlier stages, the ones building on it in later ones)
 * are dimmed. A "+" between columns inserts a stage, a "×" deletes an empty one.
 */
export function WorkGraph({
  graph,
  eyebrow = 'Work graph',
  title = 'Order of work',
  description,
  hrefs,
  activity = {},
  reorder,
  onReorder,
  className,
}: WorkGraphProps) {
  const t = useTheme()
  const c = colors(t)
  const arrow = useId()
  const titleId = useId()
  const svgRef = useRef<SVGSVGElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  /** The drag as of the last event, for the window listeners (state lags a render behind). */
  const dragRef = useRef<Drag | null>(null)
  const [refusal, setRefusal] = useState<string | null>(null)
  /** A drag just ended: the click that follows must not open the node's link. */
  const justDragged = useRef(false)
  const canReorder = !!reorder && !!onReorder && !reorder.deniedReason
  const layoutRef = useRef<ReturnType<typeof layoutGraph> | null>(null)

  // While a press is held: follow the pointer, and drop (or cancel) when it ends.
  const dragKey = drag?.key
  const dragPointer = drag?.pointerId
  useEffect(() => {
    if (!dragKey || !reorder || !onReorder) return
    const set = (d: Drag | null) => {
      dragRef.current = d
      setDrag(d)
    }
    const move = (e: globalThis.PointerEvent) => {
      const d = dragRef.current
      if (d?.pointerId !== e.pointerId) return
      const dx = e.clientX - d.x0
      const dy = e.clientY - d.y0
      const moved = d.moved || Math.hypot(dx, dy) > DRAG_THRESHOLD
      const box = svgRef.current!.getBoundingClientRect()
      const target = moved
        ? hit(
            layoutRef.current!,
            layoutRef.current!.nodeHeight,
            e.clientX - box.left,
            e.clientY - box.top,
            d.key,
          )
        : null
      set({ ...d, dx, dy, moved, target })
    }
    const up = (e: globalThis.PointerEvent) => {
      const d = dragRef.current
      if (d?.pointerId !== e.pointerId) return
      set(null)
      if (!d.moved) return
      justDragged.current = true
      if (!d.target) return
      const { node, stage } = d.target
      const next = node
        ? dropOn(reorder.layout, reorder.entries, d.key, node)
        : moveToStage(reorder.layout, reorder.entries, d.key, stage)
      if (next) {
        setRefusal(null)
        onReorder(next)
      } else {
        setRefusal(stageRefusal(reorder.entries, d.key, stage))
      }
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') set(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('keydown', key)
    }
  }, [dragKey, dragPointer, reorder, onReorder])

  if (!graph.nodes.length) return null
  // One size for every card: the tall one as soon as any card has figures to show.
  const detailed = Object.values(activity).some((a) => a?.metrics)
  const layout = layoutGraph(graph, {
    inset: reorder ? INSET : 0,
    ...(detailed ? { nodeHeight: DETAIL.height, minWidth: DETAIL.minWidth } : {}),
  })
  layoutRef.current = layout
  const rankOf = new Map(reorder?.entries.map((e) => [e.key, e.rank]))
  const dragging = drag?.moved ? drag : null
  // The stages the dragged node may sit in; a card or column is a drop target when its stage is one of them.
  const range = dragging && reorder ? stageRange(reorder.entries, dragging.key) : undefined
  const allowedStage = (stage: number) => !!range && stage >= range.lo && stage <= range.hi
  const arrange = (next: string[][]) => {
    setRefusal(null)
    onReorder!(next)
  }
  const startDrag = (key: string) => (e: PointerEvent<SVGGElement>) => {
    if (!canReorder || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    justDragged.current = false
    const d = {
      key,
      pointerId: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      dx: 0,
      dy: 0,
      moved: false,
      target: null,
    }
    dragRef.current = d
    setDrag(d)
  }
  const swallowClick = (e: MouseEvent) => {
    // Only the click on a card that follows its drag (a stage button is never one).
    if (!justDragged.current || !(e.target as Element).closest('[data-node], a.node-link')) return
    justDragged.current = false
    e.preventDefault()
    e.stopPropagation()
  }
  const { padding } = LAYOUT
  const h = layout.nodeHeight
  const w = layout.nodeWidth
  const parallel = graph.stages.filter((s) => s.mode === 'parallel').length
  const ready = graph.nodes.filter((n) => n.ready).map((n) => n.key)
  const titleOf = new Map(graph.nodes.map((n) => [n.key, n.title]))
  const summary = `${graph.stages.length} stage${graph.stages.length === 1 ? '' : 's'}, ${parallel} parallel. ${ready.length ? `Ready to start: ${ready.join(', ')}.` : 'Nothing is ready to start.'}`

  return (
    <Stack
      component="section"
      aria-labelledby={titleId}
      gap={1.5}
      data-ui="work-graph"
      className={className}
    >
      <Stack gap={0.75}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Typography id={titleId} variant="h2">
          {title}
        </Typography>
        <Typography color="text.secondary" sx={{ fontSize: 14 }}>
          {summary}
        </Typography>
        {description && (
          <Typography color="text.secondary" sx={{ fontSize: 14, maxWidth: '72ch' }}>
            {description}
          </Typography>
        )}
        {reorder && (
          <Typography color="text.secondary" sx={{ fontSize: 14, maxWidth: '72ch' }}>
            {reorder.deniedReason ??
              "Columns are stages: the runner starts an earlier stage's epics first, and the number on each card is its place in that order. Drag a card onto another to take its place, or onto a column to move it into that stage; an epic stays in a later stage than the epics it builds on. + inserts a stage, × deletes an empty one."}
          </Typography>
        )}
        {refusal && (
          <Box
            role="alert"
            data-testid="reorder-refusal"
            sx={{ fontSize: 13, color: 'warning.main' }}
          >
            {refusal}
          </Box>
        )}
      </Stack>
      <Box
        sx={{
          overflowX: 'auto',
          border: `1px solid ${c.line}`,
          borderRadius: 2,
          bgcolor: 'background.paper',
          '& a.node-link': { cursor: 'pointer', outline: 'none' },
          '& a.node-link:hover .node-card, & a.node-link:focus-visible .node-card': {
            stroke: c.accent,
            strokeWidth: 2,
          },
          '& a.node-link:focus-visible .node-card': { strokeDasharray: 'none' },
          ...(canReorder
            ? { '& [data-node]': { cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' } }
            : {}),
          ...(dragging ? { userSelect: 'none' } : {}),
        }}
        onClickCapture={swallowClick}
        onDragStart={(e) => canReorder && e.preventDefault()}
      >
        <svg
          ref={svgRef}
          role="img"
          aria-label={`${eyebrow}: ${summary}`}
          width={layout.width}
          height={layout.height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          style={{ display: 'block', fontFamily: t.typography.fontFamily }}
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
              <path d="M 0 0 L 10 5 L 0 10 z" fill={c.muted} />
            </marker>
          </defs>
          {layout.stages.map((s) => {
            const empty = s.slices.length === 0
            const dropStage = dragging ? allowedStage(s.stage) : undefined
            const isTarget =
              !!dragging && dragging.target?.node === null && dragging.target.stage === s.stage
            return (
              <g
                key={s.stage}
                data-stage={s.stage}
                data-drop={dropStage === undefined ? undefined : dropStage ? 'allowed' : 'refused'}
                opacity={dropStage === false ? 0.45 : 1}
              >
                <rect
                  x={s.x - 8}
                  y={padding / 2}
                  width={s.width + 16}
                  height={layout.height - padding}
                  rx={10}
                  fill={c.bg}
                  opacity={s.mode === 'parallel' ? 1 : 0.55}
                  stroke={
                    isTarget
                      ? dropStage
                        ? c.accent
                        : c.status('blocked').fg
                      : empty && reorder
                        ? c.line
                        : 'none'
                  }
                  strokeWidth={isTarget ? 2.5 : 1}
                  strokeDasharray={isTarget ? undefined : '4 4'}
                />
                <text
                  x={s.x}
                  y={padding + 14}
                  fontFamily={c.mono}
                  fontSize={12}
                  fontWeight={600}
                  fill={c.fg}
                >
                  Stage {s.stage}
                </text>
                <text x={s.x} y={padding + 30} fontSize={11} fill={c.status(TONE[s.status]).fg}>
                  {empty ? 'empty' : `${s.mode} · ${LABEL[s.status]}`}
                </text>
                {reorder && empty && (
                  <SvgButton
                    x={s.x + s.width - 4}
                    y={padding + 12}
                    glyph="×"
                    label={`Delete stage ${s.stage}`}
                    testId="delete-stage"
                    disabled={!canReorder}
                    onPress={() => arrange(deleteStage(reorder.layout, s.stage)!)}
                    color={c.muted}
                    bg={c.bg}
                  />
                )}
              </g>
            )
          })}
          {reorder &&
            [...layout.stages, null].map((s, i) => {
              // A "+" before each column (centred in the gap) and one after the last: insert a stage there.
              const at = i + 1
              const x = s
                ? s.x - 8 - (i === 0 ? INSET / 2 + 2 : (LAYOUT.columnGap - 16) / 2)
                : layout.stages[i - 1]!.x + layout.nodeWidth + 8 + INSET / 2 + 2
              return (
                <SvgButton
                  key={`insert-${at}`}
                  x={x}
                  y={padding + 12}
                  glyph="+"
                  testId="insert-stage"
                  label={s ? `Insert a stage before stage ${at}` : 'Add a stage at the end'}
                  disabled={!canReorder}
                  onPress={() => arrange(insertStage(reorder.layout, at))}
                  color={c.accent}
                  bg={c.bg}
                />
              )
            })}
          {layout.edges.map((e) => (
            <path
              key={`${e.from}-${e.to}`}
              data-edge={`${e.from}->${e.to}`}
              d={e.d}
              fill="none"
              stroke={c.muted}
              strokeWidth={1.5}
              strokeDasharray={e.satisfied ? undefined : '5 4'}
              opacity={e.satisfied ? 0.45 : 0.9}
              markerEnd={`url(#${arrow})`}
            />
          ))}
          {/* The dragged card last, so it draws over the others. */}
          {[...layout.nodes]
            .sort((a, b) => Number(a.key === dragging?.key) - Number(b.key === dragging?.key))
            .map((n) => {
              const tone = c.status(TONE[n.status])
              const a = activity[n.key]
              const signal = a?.signal
              const progress = a?.progress
              const metrics = a?.metrics
              const barX = n.x + 14
              const barW = w - 14 - 52
              const barY = detailed ? n.y + DETAIL.bar : n.y + h - 15
              const rank = rankOf.get(n.key)
              const isDragged = dragging?.key === n.key
              const droppable = dragging && !isDragged ? allowedStage(n.stage) : undefined
              const isTarget = !!dragging && dragging.target?.node === n.key
              const node = (
                <g
                  key={n.key}
                  data-node={n.key}
                  data-rank={rank}
                  data-drop={
                    droppable === undefined ? undefined : droppable ? 'allowed' : 'refused'
                  }
                  onPointerDown={reorder ? startDrag(n.key) : undefined}
                  transform={isDragged ? `translate(${dragging.dx} ${dragging.dy})` : undefined}
                  opacity={isDragged ? 0.85 : droppable === false ? 0.35 : 1}
                  data-status={n.status}
                  data-ready={n.ready || undefined}
                  data-signal={signal?.kind}
                  data-progress={progress ? `${progress.closed}/${progress.total}` : undefined}
                >
                  <title>{`${rank !== undefined ? `${rank}. ` : ''}${n.key}: ${n.title} (${[LABEL[n.status], n.ready && 'ready to start', describe(a)].filter(Boolean).join(', ')})`}</title>
                  <rect
                    className="node-card"
                    x={n.x}
                    y={n.y}
                    width={w}
                    height={h}
                    rx={8}
                    fill={tone.bg}
                    stroke={n.ready ? c.accent : tone.fg}
                    strokeWidth={n.ready ? 2 : 1}
                    strokeDasharray={n.ready ? '6 3' : undefined}
                  />
                  {isTarget && (
                    <rect
                      data-drop-target
                      x={n.x - 3}
                      y={n.y - 3}
                      width={w + 6}
                      height={h + 6}
                      rx={10}
                      fill="none"
                      stroke={droppable ? c.accent : c.status('blocked').fg}
                      strokeWidth={2.5}
                    />
                  )}
                  <rect x={n.x} y={n.y} width={5} height={h} rx={2} fill={tone.fg} />
                  {rank !== undefined && (
                    <g data-rank-badge>
                      <circle cx={n.x} cy={n.y} r={10} fill={c.accent} />
                      <text
                        x={n.x}
                        y={n.y + 3.5}
                        textAnchor="middle"
                        fontSize={10}
                        fontWeight={700}
                        fill={c.bg}
                      >
                        {rank}
                      </text>
                    </g>
                  )}
                  <text
                    x={n.x + 14}
                    y={n.y + 22}
                    fontFamily={c.mono}
                    fontSize={13}
                    fontWeight={600}
                    fill={c.fg}
                  >
                    {n.key}
                  </text>
                  <text
                    x={n.x + w - 10}
                    y={n.y + 22}
                    fontSize={10.5}
                    textAnchor="end"
                    fill={n.ready ? c.accent : tone.fg}
                  >
                    {n.ready ? 'ready' : LABEL[n.status]}
                  </text>
                  <text x={n.x + 14} y={n.y + 42} fontSize={12} fill={c.muted}>
                    {clip(n.title, 22 + Math.floor((w - LAYOUT.nodeWidth) / 7))}
                  </text>
                  {signal && (
                    <g data-signal-line>
                      <circle
                        cx={n.x + 17.5}
                        cy={n.y + 57.5}
                        r={3.5}
                        fill={
                          signal.kind === 'idle' ? 'none' : c.status(SIGNAL[signal.kind].tone).fg
                        }
                        stroke={c.status(SIGNAL[signal.kind].tone).fg}
                        strokeWidth={1.5}
                      >
                        {signal.kind === 'working' && (
                          <animate
                            attributeName="opacity"
                            values="1;0.35;1"
                            dur="1.6s"
                            repeatCount="indefinite"
                          />
                        )}
                      </circle>
                      <text
                        x={n.x + 26}
                        y={n.y + 61}
                        fontSize={10.5}
                        fontWeight={600}
                        fill={c.status(SIGNAL[signal.kind].tone).fg}
                      >
                        {clip(signalText(signal), 26 + Math.floor((w - LAYOUT.nodeWidth) / 6))}
                      </text>
                    </g>
                  )}
                  {metrics && (
                    <g data-metrics>
                      {metricFigures(metrics).map((f, i) => {
                        const [labelY, valueY] = DETAIL.figureRows[Math.floor(i / 2)]!
                        const x = n.x + 14 + ((i % 2) * (w - 24)) / 2
                        return (
                          <g
                            key={f.label}
                            data-figure={f.label.toLowerCase()}
                            data-warn={f.warn || undefined}
                          >
                            <text
                              x={x}
                              y={n.y + labelY}
                              fontSize={8.5}
                              fontWeight={600}
                              letterSpacing={0.8}
                              fill={c.muted}
                            >
                              {f.label.toUpperCase()}
                            </text>
                            <text
                              x={x}
                              y={n.y + valueY}
                              fontFamily={c.condensed}
                              fontSize={15}
                              fontWeight={600}
                              fill={f.warn ? c.status('wip').fg : c.fg}
                            >
                              {f.value}
                            </text>
                          </g>
                        )
                      })}
                      {metricTallies(metrics).map((row, i) => {
                        const y = n.y + DETAIL.tally + i * DETAIL.tallyStep
                        const x = n.x + 14 + DETAIL.tallyBar
                        const width = w - 14 - DETAIL.tallyBar - DETAIL.tallyCount
                        return (
                          <g key={row.label} data-tally={row.label.toLowerCase()}>
                            <text x={n.x + 14} y={y} fontSize={10} fill={c.muted}>
                              {row.label}
                            </text>
                            <rect x={x} y={y - 5} width={width} height={3} rx={1.5} fill={c.line} />
                            {row.done > 0 && (
                              <rect
                                data-tally-fill
                                x={x}
                                y={y - 5}
                                width={(width * row.done) / row.total}
                                height={3}
                                rx={1.5}
                                fill={c.accent}
                              />
                            )}
                            <text
                              x={n.x + w - 10}
                              y={y}
                              fontFamily={c.mono}
                              fontSize={10}
                              textAnchor="end"
                              fill={row.failing ? c.status('blocked').fg : c.muted}
                            >
                              {row.total ? `${row.done}/${row.total}` : 'none yet'}
                            </text>
                          </g>
                        )
                      })}
                    </g>
                  )}
                  {progress && (
                    <g data-progress-bar>
                      <rect x={barX} y={barY} width={barW} height={5} rx={2.5} fill={c.line} />
                      {/* Widest first, each from the left edge, so every segment keeps the bar's round ends. */}
                      {(
                        [
                          [
                            'blocked',
                            progress.closed + progress.inProgress + progress.blocked,
                            progress.blocked,
                          ],
                          ['wip', progress.closed + progress.inProgress, progress.inProgress],
                          ['done', progress.closed, progress.closed],
                        ] as const
                      ).map(
                        ([segment, upTo, n]) =>
                          n > 0 && (
                            <rect
                              key={segment}
                              data-segment={segment}
                              x={barX}
                              y={barY}
                              height={5}
                              rx={2.5}
                              width={(barW * upTo) / progress.total}
                              fill={c.status(segment).fg}
                            />
                          ),
                      )}
                      <text
                        x={n.x + w - 10}
                        y={barY + 5}
                        fontFamily={c.mono}
                        fontSize={10.5}
                        textAnchor="end"
                        fill={c.muted}
                      >
                        {progress.closed}/{progress.total}
                      </text>
                    </g>
                  )}
                </g>
              )
              return hrefs?.[n.key] ? (
                <SvgLink
                  key={n.key}
                  to={hrefs[n.key]!}
                  label={`${n.key}: ${n.title}`}
                  className="node-link"
                >
                  {node}
                </SvgLink>
              ) : (
                node
              )
            })}
        </svg>
      </Box>
      <Box component="ol" aria-label="Stages" sx={visuallyHidden}>
        {graph.stages.map((s) => (
          <li key={s.stage}>
            Stage {s.stage}, {s.mode}, {LABEL[s.status]}:{' '}
            {s.slices
              .map((k) => {
                const more = describe(activity[k])
                const rank = rankOf.get(k)
                return `${rank !== undefined ? `#${rank} ` : ''}${k} ${titleOf.get(k)}${more ? ` (${more})` : ''}`
              })
              .join('; ')}
          </li>
        ))}
      </Box>
    </Stack>
  )
}

// Pixel strings, not numbers: in `sx`, width / height 1 mean 100% and m: -1 is a spacing unit,
// which made this absolutely placed list as wide as the page and gave it a horizontal scroll.
const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  p: 0,
  m: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const
