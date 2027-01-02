import type {
  WorkGraphModel as WorkGraph,
  WorkGraphNodeItem as GraphNode,
  WorkGraphStageItem as GraphStage,
} from '../../types'

/** Sizes, in SVG user units. */
export const LAYOUT = {
  nodeWidth: 168,
  nodeHeight: 88,
  /** Horizontal gap between stage columns (room for the edges). */
  columnGap: 64,
  rowGap: 16,
  /** Space above the nodes for the stage labels. */
  header: 44,
  padding: 12,
} as const

/** Approximate advance of one 13px monospace key character, and room for the status label beside it. */
const KEY_CHAR = 8
const KEY_CHROME = 14 + 12 + 72

/** Node width: the default, or wider so the longest key and its status label don't overlap (epic keys are long). */
export function nodeWidthFor(graph: WorkGraph): number {
  const longest = Math.max(0, ...graph.nodes.map((n) => n.key.length))
  return Math.max(LAYOUT.nodeWidth, longest * KEY_CHAR + KEY_CHROME)
}

export interface PlacedNode extends GraphNode {
  x: number
  y: number
}

export interface PlacedEdge {
  from: string
  to: string
  /** SVG path: a cubic curve from the prerequisite's right edge to the dependent's left edge. */
  d: string
  /** The prerequisite is closed (done or left out), so this edge no longer holds anything up. */
  satisfied: boolean
}

export interface PlacedStage extends GraphStage {
  /** Left edge and width of the stage column. */
  x: number
  width: number
}

export interface GraphLayout {
  /** Width of every node box. */
  nodeWidth: number
  width: number
  height: number
  /** Height of every node box. */
  nodeHeight: number
  nodes: PlacedNode[]
  edges: PlacedEdge[]
  stages: PlacedStage[]
}

const CLOSED = new Set(['done', 'left_out'])

/**
 * Place the work graph left to right: one column per stage, slices stacked in
 * their stage and centred on the tallest column. Transitive edges are left out
 * (a longer path already shows the order). `nodeHeight` and `minWidth` make
 * room for cards that show more than the default one does. Pure.
 */
export function layoutGraph(
  graph: WorkGraph,
  {
    inset = 0,
    nodeHeight: h = LAYOUT.nodeHeight,
    minWidth = 0,
  }: { inset?: number; nodeHeight?: number; minWidth?: number } = {},
): GraphLayout {
  const { columnGap, rowGap, header } = LAYOUT
  // Extra room left and right (for controls beside the first and last column).
  const padding = LAYOUT.padding + inset
  const w = Math.max(nodeWidthFor(graph), minWidth)
  const tallest = Math.max(1, ...graph.stages.map((s) => s.slices.length))
  const columnHeight = tallest * h + (tallest - 1) * rowGap
  const byKey = new Map(graph.nodes.map((n) => [n.key, n]))

  const stages: PlacedStage[] = graph.stages.map((s, i) => ({
    ...s,
    x: padding + i * (w + columnGap),
    width: w,
  }))
  const nodes: PlacedNode[] = graph.stages.flatMap((s, i) => {
    const stackHeight = s.slices.length * h + (s.slices.length - 1) * rowGap
    const top = LAYOUT.padding + header + (columnHeight - stackHeight) / 2
    return s.slices.map((key, row) => ({
      ...byKey.get(key)!,
      x: stages[i]!.x,
      y: top + row * (h + rowGap),
    }))
  })
  const placed = new Map(nodes.map((n) => [n.key, n]))

  const edges: PlacedEdge[] = graph.edges
    .filter((e) => !e.transitive)
    .map((e) => {
      const a = placed.get(e.from)!
      const b = placed.get(e.to)!
      const x1 = a.x + w
      const y1 = a.y + h / 2
      const x2 = b.x
      const y2 = b.y + h / 2
      const bend = Math.max(24, (x2 - x1) / 2)
      return {
        from: e.from,
        to: e.to,
        d: `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`,
        satisfied: CLOSED.has(a.status),
      }
    })

  return {
    nodeWidth: w,
    nodeHeight: h,
    width:
      padding * 2 + Math.max(1, stages.length) * w + Math.max(0, stages.length - 1) * columnGap,
    height: LAYOUT.padding * 2 + header + columnHeight,
    nodes,
    edges,
    stages,
  }
}
