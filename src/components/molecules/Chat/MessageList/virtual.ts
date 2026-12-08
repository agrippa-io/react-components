export interface VirtualRangeInput {
  /** Each row's height: measured where known, else the estimate. */
  sizes: number[]
  scrollTop: number
  viewportHeight: number
  /** Extra pixels rendered above and below the viewport. */
  overscan: number
}

export interface VirtualRange {
  /** First rendered row. */
  start: number
  /** One past the last rendered row. */
  end: number
  /** Space above the first rendered row. */
  before: number
  /** Space below the last rendered row. */
  after: number
  total: number
  /** `offsets[i]` is the top of row `i`; `offsets[sizes.length]` is the total. */
  offsets: number[]
}

/** Prefix sums of the row heights. */
export const rowOffsets = (sizes: number[]): number[] => {
  const offsets = new Array<number>(sizes.length + 1)
  offsets[0] = 0
  for (let i = 0; i < sizes.length; i += 1) offsets[i + 1] = offsets[i] + sizes[i]
  return offsets
}

/** The rows that overlap the viewport (plus the overscan), by binary search. */
export const computeVirtualRange = ({
  sizes,
  scrollTop,
  viewportHeight,
  overscan,
}: VirtualRangeInput): VirtualRange => {
  const offsets = rowOffsets(sizes)
  const total = offsets[sizes.length]
  const top = Math.max(0, scrollTop - overscan)
  const bottom = scrollTop + viewportHeight + overscan

  // The last row whose top is at or above `top`.
  let lo = 0
  let hi = Math.max(0, sizes.length - 1)
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2)
    if (offsets[mid] <= top) lo = mid
    else hi = mid - 1
  }
  const start = sizes.length === 0 ? 0 : lo
  let end = start
  while (end < sizes.length && offsets[end] < bottom) end += 1
  return {
    start,
    end,
    before: offsets[start],
    after: total - offsets[end],
    total,
    offsets,
  }
}
