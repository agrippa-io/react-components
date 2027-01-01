import { defineFixture } from '../../fixtures'
import type { StageRefItem, StepRefItem, TallyModel } from '../types/common'

export const buildStepRef = defineFixture<StepRefItem>((i) => ({
  key: `1.${i}`,
  title: `Step ${i}`,
  status: 'planned',
}))

export const buildStageRef = defineFixture<StageRefItem>((i) => ({
  key: String(i).padStart(2, '0'),
  title: `Stage ${i}`,
  status: 'planned',
}))

export const buildTally = defineFixture<TallyModel>((i) => ({ done: i, total: i + 2 }))
