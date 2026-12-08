import { computeVirtualRange, rowOffsets } from './virtual'

describe('rowOffsets', () => {
  it('sums the heights', () => {
    expect(rowOffsets([10, 20, 30])).toEqual([0, 10, 30, 60])
    expect(rowOffsets([])).toEqual([0])
  })
})

describe('computeVirtualRange', () => {
  const sizes = Array.from({ length: 100 }, () => 50)

  it('renders the rows in view plus the overscan', () => {
    const range = computeVirtualRange({
      sizes,
      scrollTop: 1000,
      viewportHeight: 200,
      overscan: 100,
    })
    expect(range).toMatchObject({ start: 18, end: 26, before: 900, after: 3700, total: 5000 })
  })

  it('clamps at the top and the bottom', () => {
    expect(
      computeVirtualRange({ sizes, scrollTop: 0, viewportHeight: 200, overscan: 100 }),
    ).toMatchObject({ start: 0, end: 6, before: 0 })
    expect(
      computeVirtualRange({ sizes, scrollTop: 4800, viewportHeight: 200, overscan: 100 }),
    ).toMatchObject({ start: 94, end: 100, after: 0 })
  })

  it('handles rows of different heights', () => {
    const range = computeVirtualRange({
      sizes: [100, 10, 10, 10, 300, 20],
      scrollTop: 115,
      viewportHeight: 10,
      overscan: 0,
    })
    expect(range).toMatchObject({ start: 2, end: 4, before: 110, after: 320 })
  })

  it('handles an empty list', () => {
    expect(
      computeVirtualRange({ sizes: [], scrollTop: 0, viewportHeight: 200, overscan: 0 }),
    ).toMatchObject({ start: 0, end: 0, before: 0, after: 0, total: 0 })
  })
})
