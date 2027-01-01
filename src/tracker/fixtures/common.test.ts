import { describe, expect, it } from 'vitest'

import { buildStageRef, buildStepRef, buildTally } from './common'

describe('common tracker fixtures', () => {
  it('builds a step ref with overrides', () => {
    buildStepRef.reset()
    expect(buildStepRef()).toEqual({ key: '1.1', title: 'Step 1', status: 'planned' })
    expect(buildStepRef({ status: 'done' }).status).toBe('done')
  })

  it('builds a stage ref', () => {
    expect(buildStageRef({}, 3)).toEqual({ key: '03', title: 'Stage 3', status: 'planned' })
  })

  it('builds a tally list', () => {
    expect(buildTally.list(2)).toEqual([
      { done: 1, total: 3 },
      { done: 2, total: 4 },
    ])
  })
})
