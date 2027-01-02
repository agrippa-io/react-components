import { defineFixture, fixtureId, minutesAgo } from '../../fixtures'
import type {
  AcceptanceCriterionItem,
  AttentionItem,
  EpicCardItem,
  EpicFilterModel,
  EpicPriorityItem,
  EstimateAssumptions,
  EstimateChartStageItem,
  EstimateChartStepItem,
  EstimateControlsProps,
  EstimateOptionItem,
  EstimateSummaryModel,
  FollowUpItem,
  LinkItem,
  PhaseCardItem,
  PhasePlanModel,
  PhaseWeightsModel,
  PipelineStageItem,
  SliceItemNode,
  SliceRowItem,
  StageCommandItem,
  StageGroupsModel,
  StageJobItem,
  StagePlanStepItem,
  StageProgressModel,
  StageRefListItem,
  StageRunItem,
  StageStepRow,
  StageWaveItem,
  StepChangeRow,
  StepJobItem,
  StepLinkRef,
  StepLinkRow,
  StepProgressModel,
  StepRefListItem,
  StepTestRow,
  TimeSavedModel,
  TimelineEntryItem,
  UserActionGroupItem,
  EpicUserActionItem,
  EpicUserActionsSummaryModel,
} from '../types/groupA'

const stepKey = (i: number) => `1.${i}`
const stepId = (i: number) => `demo-1:${stepKey(i)}`

export const buildStepRefListItem = defineFixture<StepRefListItem>((i) => ({
  key: stepKey(i),
  stepId: stepId(i),
  href: `/steps/${stepId(i)}`,
  title: `Step ${i}`,
  status: 'planned',
}))

export const buildStageRefListItem = defineFixture<StageRefListItem>((i) => ({
  key: fixtureId('s', i).slice(-2),
  stageId: `demo-1:${fixtureId('s', i).slice(-2)}`,
  href: `/stages/demo-1:${fixtureId('s', i).slice(-2)}`,
  title: `Stage ${i}`,
  status: 'in_progress',
}))

export const buildStepLinkRef = defineFixture<StepLinkRef>((i) => ({
  stepId: stepId(i),
  key: stepKey(i),
}))

export const buildLinkItem = defineFixture<LinkItem>((i) => ({
  kind: 'pr',
  label: `repo#${i}`,
  url: `https://example.test/pull/${i}`,
  state: 'merged',
}))

export const buildStepLinkRow = defineFixture<StepLinkRow>((i) => ({
  ...buildLinkItem({}, i),
  step: buildStepLinkRef({}, i),
}))

export const buildAcceptanceCriterion = defineFixture<AcceptanceCriterionItem>((i) => ({
  text: `Criterion ${i} holds`,
  met: i === 1,
}))

export const buildAttentionItem = defineFixture<AttentionItem>((i) => ({
  code: 'step_blocked',
  level: 'error',
  message: `Step ${stepKey(i)} is **blocked**`,
  href: `/steps/${stepId(i)}`,
}))

export const buildEpicCardItem = defineFixture<EpicCardItem>((i) => ({
  key: `demo-${i}`,
  title: `Demo epic ${i}`,
  status: 'in_progress',
  description: 'A demo epic with a `description`.',
  updatedAt: minutesAgo(90 * i),
  slices: { done: i, total: i + 3 },
}))

export const buildEpicFilterModel = defineFixture<EpicFilterModel>(() => ({ q: '', status: [] }))

export const buildEpicPriorityItem = defineFixture<EpicPriorityItem>((i) => ({
  key: `demo-${i}`,
  title: `Demo epic ${i}`,
  status: 'planned',
  rank: i,
  stage: i,
  blockers: [],
  dependents: [],
}))

export const buildEpicUserActionsSummary = defineFixture<EpicUserActionsSummaryModel>(() => ({
  open: 3,
  ready: 1,
  guideMissing: 1,
}))

export const buildEpicUserActionItem = defineFixture<EpicUserActionItem>((i) => ({
  stepId: stepId(i),
  key: stepKey(i),
  title: `Approve the thing ${i}`,
  guideProgress: { done: i, total: 4 },
  readinessLabel: 'Ready',
  readinessTone: 'done',
}))

export const buildUserActionGroup = defineFixture<UserActionGroupItem>((i) => ({
  stageId: `demo-1:0${i}`,
  key: `0${i}`,
  title: `Stage ${i}`,
  ready: 1,
  actions: buildEpicUserActionItem.list(2),
}))

export const buildEstimateOption = defineFixture<EstimateOptionItem>((i) => ({
  id: `option-${i}`,
  name: `Option ${i}`,
  note: `Note ${i}`,
}))

export const buildEstimateControls = defineFixture<EstimateControlsProps>(() => ({
  model: 'option-1',
  effort: 'option-1',
  models: buildEstimateOption.list(2),
  efforts: buildEstimateOption.list(3),
  perStepLabel: '12m',
  onModelChange: () => undefined,
  onEffortChange: () => undefined,
}))

export const buildEstimateSummary = defineFixture<EstimateSummaryModel>(() => ({
  openEpics: 4,
  openSteps: 31,
  timeToComplete: '6h 12m',
}))

export const buildEstimateAssumptions = defineFixture<EstimateAssumptions>(() => ({
  baseMinutesPerStep: 12,
  modelName: 'Claude Sonnet',
  modelFactor: 0.8,
  effortName: 'Medium',
  effortFactor: 1,
}))

export const buildEstimateChartStep = defineFixture<EstimateChartStepItem>((i) => ({
  key: stepKey(i),
  status: 'done',
  startedAt: minutesAgo(600 - 120 * i),
  finishedAt: minutesAgo(540 - 120 * i),
  estimateMinutes: 60,
}))

export const buildEstimateChartStage = defineFixture<EstimateChartStageItem>((i) => ({
  key: `0${i}`,
  title: `Stage ${i}`,
  status: 'done',
  startedAt: minutesAgo(600),
  finishedAt: minutesAgo(200),
  estimateMinutes: 240,
  estimateSource: 'steps',
  steps: buildEstimateChartStep.list(2),
}))

export const buildTimeSaved = defineFixture<TimeSavedModel>(() => ({
  estimated: 240,
  actual: 180,
  saved: 60,
  finished: 5,
}))

export const buildPhaseWeights = defineFixture<PhaseWeightsModel>(() => ({
  unlock: 30,
  leveragePerEpic: 5,
  progress: 20,
  review: 3,
  blocked: -4,
}))

export const buildPhaseCardItem = defineFixture<PhaseCardItem>((i) => ({
  rank: i,
  epic: { key: `demo-${i}`, title: `Demo epic ${i}`, status: 'in_progress' },
  score: 40 - i,
  progress: 0.25,
  remainingSlices: 3,
  reasons: ['Unblocks 2 other epics'],
  circular: false,
  next: [{ key: stepKey(i), title: `Step ${i}`, status: 'planned' }],
  estimate: { steps: 12, timeLabel: '2h 30m' },
}))

export const buildPhasePlan = defineFixture<PhasePlanModel>(() => ({
  recommendations: buildPhaseCardItem.list(2),
  closed: ['old-1'],
  weights: buildPhaseWeights(),
}))

export const buildSliceItemNode = defineFixture<SliceItemNode>((i) => ({
  key: stepKey(i),
  title: `Item ${i}`,
  status: 'done',
  result: 'Shipped in `#12`.',
  links: [buildLinkItem({}, i)],
  children: [],
}))

export const buildSliceRowItem = defineFixture<SliceRowItem>((i) => ({
  key: `0${i}`,
  title: `Stage ${i}`,
  status: 'in_progress',
  scope: 'What the stage covers.',
  closedOn: null,
  items: buildSliceItemNode.list(2),
}))

export const buildFollowUpItem = defineFixture<FollowUpItem>((i) => ({
  id: fixtureId('fu', i),
  itemKey: stepKey(i),
  text: `Follow up ${i}`,
  status: 'open',
  carriedTo: null,
}))

export const buildStageGroups = defineFixture<StageGroupsModel>(() => ({
  blocked: [],
  active: buildSliceRowItem.list(1),
  idle: [buildSliceRowItem({ key: '02' })],
  followUp: [],
  completed: [buildSliceRowItem({ key: '03', status: 'done', closedOn: '2026-01-10' })],
}))

export const buildStageCommand = defineFixture<StageCommandItem>((i) => ({
  label: `Command ${i}`,
  command: `npm run epic -- stage demo-1 0${i}`,
}))

export const buildStageWave = defineFixture<StageWaveItem>((i) => ({
  wave: i,
  mode: 'parallel',
  status: 'planned',
  steps: [stepKey(i)],
}))

export const buildStagePlanStep = defineFixture<StagePlanStepItem>((i) => ({
  key: stepKey(i),
  stepId: stepId(i),
  href: `/steps/${stepId(i)}`,
  title: `Step ${i}`,
  status: 'planned',
  ready: true,
  dependsOn: [],
}))

export const buildStageProgress = defineFixture<StageProgressModel>(() => ({
  percent: 40,
  steps: { total: 5, closed: 2, byStatus: { done: 2, in_progress: 1, planned: 2 } },
  estimate: {
    totalMinutes: 300,
    remainingMinutes: 180,
    doneMinutes: 120,
    source: 'steps',
    unestimatedSteps: 1,
  },
  elapsedMinutes: 140,
  criteria: { done: 3, total: 8 },
  changes: { done: 2, total: 6 },
  tests: { passing: 4, failing: 1, total: 7 },
}))

export const buildStageJob = defineFixture<StageJobItem>(() => ({
  state: 'running',
  attempts: 1,
  heartbeatAt: minutesAgo(2),
  error: null,
  exitCode: null,
  lastLog: ['started', 'wave 1'],
}))

export const buildStepJob = defineFixture<StepJobItem>((i) => ({
  key: stepKey(i),
  stepId: stepId(i),
  href: `/steps/${stepId(i)}`,
  state: 'running',
  attempts: 1,
  heartbeatAt: minutesAgo(1),
  error: null,
}))

export const buildStageRun = defineFixture<StageRunItem>((i) => ({
  runId: `${fixtureId('run', i)}-aaaaaaaa`,
  runState: 'running',
  createdAt: minutesAgo(30),
  job: buildStageJob(),
  steps: buildStepJob.list(2),
}))

export const buildStageStepRow = defineFixture<StageStepRow>((i) => ({
  key: stepKey(i),
  stepId: stepId(i),
  href: `/steps/${stepId(i)}`,
  title: `Step ${i}`,
  status: 'in_progress',
  depth: 0,
  leaf: true,
  wave: 1,
  ready: false,
  estimateLabel: '1h',
  startedAt: minutesAgo(120),
  lastActivityAt: minutesAgo(5),
  criteria: { done: 1, total: 3 },
  tests: { passing: 2, failing: 1, total: 3 },
  prs: 1,
  ci: { text: 'run 4127: tests', failed: false, href: null, state: 'running' },
}))

export const buildStepChangeRow = defineFixture<StepChangeRow>((i) => ({
  file: `src/thing${i}.ts`,
  symbol: 'thing',
  status: 'done',
  description: 'Adds the `thing`.',
  step: buildStepLinkRef({}, i),
}))

export const buildStepTestRow = defineFixture<StepTestRow>((i) => ({
  name: `does thing ${i}`,
  status: 'passing',
  description: 'Checks the `thing`.',
  step: buildStepLinkRef({}, i),
}))

export const buildPipelineStage = defineFixture<PipelineStageItem>(() => ({
  status: 'planned',
  at: minutesAgo(300),
  state: 'done',
}))

export const buildStepProgress = defineFixture<StepProgressModel>(() => ({
  criteria: { done: 1, total: 2 },
  changes: { done: 1, total: 3 },
  tests: { done: 2, total: 2 },
  failingTests: 0,
  percent: 50,
  stages: [
    buildPipelineStage(),
    buildPipelineStage({ status: 'in_progress', state: 'current' }),
    buildPipelineStage({ status: 'in_review', at: null, state: 'upcoming' }),
    buildPipelineStage({ status: 'done', at: null, state: 'upcoming' }),
  ],
  elapsedMinutes: 45,
  estimate: { minutes: 60, source: 'default' },
  overEstimate: false,
}))

export const buildTimelineEntry = defineFixture<TimelineEntryItem>((i) => ({
  id: fixtureId('ev', i),
  kind: 'progress',
  at: minutesAgo(60 - i),
  actor: 'claude',
  source: 'step',
  message: `Event ${i} happened`,
  step: stepKey(i),
}))
