import { defineFixture, fixtureId, FIXTURE_NOW, minutesAgo } from '../../fixtures'
import type {
  ActiveRunsProps,
  CiQueuePanelModel,
  CiQueuePanelProps,
  CiQueueRow,
  ContributionDayItem,
  ContributionGraphProps,
  ContributionLimitDayItem,
  ContributionRange,
  JobAttemptItem,
  JobDetailModel,
  JobDetailProps,
  JobTargetModel,
  LiveIndicatorProps,
  MergeGraphModel,
  MergeGraphNodeItem,
  MergeGraphProps,
  MergeGraphViewModel,
  MergeGraphViewProps,
  MergeEdgesPrItem,
  MergeEdgesSectionProps,
  MergeQueueLaneItem,
  MergeQueueModel,
  MergeQueuePanelProps,
  MergeQueuePrItem,
  PlayAllButtonProps,
  PlayAllDialogProps,
  PlayAllRow,
  ProposalCardItem,
  ProposalCardProps,
  ProposalCompareProps,
  ProposalDiffModel,
  ProposalDiffViewProps,
  ProposalOptionItem,
  ProposalProgressBarProps,
  ProposalReportModel,
  ProposalReportProps,
  RecommendationCardProps,
  RecommendationItem,
  RunControlsProps,
  RunFiltersProps,
  RunGraphEpicModel,
  RunGraphJobItem,
  RunGraphProps,
  RunGraphSliceItem,
  RunRow,
  RunShellEntryItem,
  RunShellListProps,
  RunsTableProps,
  WorkGraphActivityModel,
  WorkGraphModel,
  WorkGraphNodeItem,
  WorkGraphPriorityItem,
  WorkGraphProps,
} from '../types/groupB'

const NOW = FIXTURE_NOW.toISOString()

// ---------------------------------------------------------------- runs

export const buildRunRow = defineFixture<RunRow>((i) => ({
  id: `${fixtureId('run', i)}-abcdef12`,
  epics: ['design-system-tracker-1', 'theme-builder-1'],
  state: 'running',
  jobs: { pending: 2, running: 1, finished: 3, failed: 0 },
  createdAt: minutesAgo(30 + i),
  finishedAt: null,
  actor: 'claude',
  unblockOnReview: i % 2 === 0,
}))

export const buildActiveRunsProps = defineFixture<ActiveRunsProps>(() => ({
  epicKey: 'design-system-tracker-1',
  runs: buildRunRow.list(2),
  now: NOW,
}))

export const buildRunsTableProps = defineFixture<RunsTableProps>(() => ({
  runs: [
    ...buildRunRow.list(2),
    buildRunRow(
      {
        state: 'finished',
        finishedAt: minutesAgo(5),
        jobs: { pending: 0, running: 0, finished: 6, failed: 0 },
      },
      3,
    ),
  ],
  now: NOW,
}))

export const buildRunShellEntry = defineFixture<RunShellEntryItem>((i) => ({
  id: `${fixtureId('run', i)}-abcdef12`,
  createdAt: minutesAgo(20 * i),
  pillLabel: 'Running',
  pillTone: 'wip',
  detail: '3 sessions · 2 open',
}))

export const buildRunShellListProps = defineFixture<RunShellListProps>(() => ({
  groups: {
    blocked: [buildRunShellEntry({ pillLabel: 'Blocked', pillTone: 'blocked' }, 1)],
    running: [buildRunShellEntry({}, 2)],
    idle: [],
    complete: [
      buildRunShellEntry(
        { pillLabel: 'Finished', pillTone: 'done', detail: '5/5 jobs finished' },
        3,
      ),
    ],
  },
  selectedId: `${fixtureId('run', 2)}-abcdef12`,
  onSelect: () => undefined,
  now: NOW,
}))

export const buildRunControlsProps = defineFixture<RunControlsProps>(() => ({
  available: { start: false, stop: true, restart: true, terminate: true },
  onAction: () => undefined,
}))

export const buildRunFiltersProps = defineFixture<RunFiltersProps>(() => ({
  value: { state: 'running' },
  onChange: () => undefined,
  epics: ['design-system-tracker-1', 'theme-builder-1'],
}))

export const buildJobDetailModel = defineFixture<JobDetailModel>((i) => ({
  id: fixtureId('job', i),
  name: `3.${i}`,
  kind: 'step',
  state: 'running',
  epicKey: 'design-system-tracker-1',
  sliceKey: '03',
  itemKey: `3.${i}`,
  attempts: 2,
  pid: 4242,
  exitCode: null,
  error: null,
  startedAt: minutesAgo(12),
  heartbeatAt: minutesAgo(1),
  finishedAt: null,
  lastLog: ['reading the slice file', 'writing types'],
}))

export const buildJobAttempt = defineFixture<JobAttemptItem>((i) => ({
  number: i,
  state: i === 1 ? 'failed' : 'running',
  startedAt: minutesAgo(40 - i * 20),
  endedAt: i === 1 ? minutesAgo(25) : null,
  exitCode: i === 1 ? 1 : null,
  error: i === 1 ? 'tsc failed' : null,
}))

export const buildJobTarget = defineFixture<JobTargetModel>(() => ({
  slice: {
    key: '03',
    title: 'Move the panels',
    status: 'in_progress',
    stepCount: 4,
    links: [{ kind: 'doc', label: 'Slice file', url: 'https://example.test/slice' }],
  },
  item: {
    key: '3.1',
    title: 'Write the view models',
    status: 'in_progress',
    result: null,
    links: [
      {
        kind: 'pr',
        label: 'react-components PR 204',
        url: 'https://example.test/pr/204',
        state: 'open',
      },
      { kind: 'doc', label: 'Notes', url: 'https://example.test/notes' },
    ],
  },
}))

export const buildJobDetailProps = defineFixture<JobDetailProps>(() => ({
  runId: `${fixtureId('run', 1)}-abcdef12`,
  job: buildJobDetailModel({}, 1),
  attempts: buildJobAttempt.list(2),
  target: buildJobTarget({}, 1),
  now: NOW,
}))

export const buildRunGraphJob = defineFixture<RunGraphJobItem>((i) => ({
  id: fixtureId('job', i),
  itemKey: `3.${i}`,
  state: 'running',
  attempts: 1,
  error: null,
  lastLogLine: 'writing types',
}))

export const buildRunGraphSlice = defineFixture<RunGraphSliceItem>((i) => ({
  sliceKey: String(i).padStart(2, '0'),
  title: `Slice ${i}`,
  state: 'running',
  queued: true,
  after: i > 1 ? [String(i - 1).padStart(2, '0')] : [],
  stageJob: buildRunGraphJob({ itemKey: null }, 10 + i),
  steps: buildRunGraphJob.list(2),
}))

export const buildRunGraphEpic = defineFixture<RunGraphEpicModel>(() => ({
  epicKey: 'design-system-tracker-1',
  columns: [
    { stage: 1, mode: 'serial', slices: [buildRunGraphSlice({}, 1)] },
    {
      stage: 2,
      mode: 'parallel',
      slices: [buildRunGraphSlice({ queued: false, state: 'pending' }, 2)],
    },
  ],
  edges: [{ from: '01', to: '02' }],
}))

export const buildRunGraphProps = defineFixture<RunGraphProps>(() => ({
  graphs: [buildRunGraphEpic({}, 1)],
  runId: `${fixtureId('run', 1)}-abcdef12`,
}))

export const buildLiveIndicatorProps = defineFixture<LiveIndicatorProps>(() => ({
  state: 'live',
  updatedAt: minutesAgo(2),
}))

// ---------------------------------------------------------------- CI queue

export const buildCiQueueRow = defineFixture<CiQueueRow>((i) => ({
  id: fixtureId('ci', i),
  position: i,
  state: i === 1 ? 'running' : 'waiting',
  owner: { epicKey: 'design-system-tracker-1', sliceKey: '03', itemKey: `3.${i}` },
  repoName: 'react-components',
  worktree: `react-components-design-system-tracker-1-3.${i}`,
  timing: i === 1 ? 'running 4m, about 2m left' : 'starts in about 2m',
  percent: i === 1 ? 60 : 10,
  overdue: false,
  estimated: true,
  tests: i === 1 ? { passed: 120, failed: 1, skipped: 2, done: 123, total: 200 } : null,
}))

export const buildCiQueuePanelModel = defineFixture<CiQueuePanelModel>(() => ({
  host: 'dev-laptop',
  parallel: 3,
  runner: 'runner-1',
  stale: false,
  reportedAt: minutesAgo(1),
  summary: {
    running: 1,
    waiting: 1,
    clearsLabel: 'Clears in about 6m',
    tests: { passed: 120, failed: 1 },
  },
  rows: buildCiQueueRow.list(2),
}))

export const buildCiQueuePanelProps = defineFixture<CiQueuePanelProps>(() => ({
  queue: buildCiQueuePanelModel({}, 1),
}))

// ---------------------------------------------------------------- contributions

export const buildContributionRange = defineFixture<ContributionRange>(() => ({
  kind: 'month',
  from: '2026-01-01',
  to: '2026-01-31',
  label: 'January 2026',
}))

export const buildContributionDay = defineFixture<ContributionDayItem>((i) => ({
  date: `2026-01-${String(i).padStart(2, '0')}`,
  count: i % 5,
  kinds: { pr_commit: i % 5 },
}))

export const buildContributionLimitDay = defineFixture<ContributionLimitDayItem>((i) => ({
  date: `2026-01-${String(10 + i).padStart(2, '0')}`,
  note: 'Credit limit reached',
}))

export const buildContributionGraphProps = defineFixture<ContributionGraphProps>(() => ({
  range: buildContributionRange({}, 1),
  days: buildContributionDay.list(14),
  limitDays: buildContributionLimitDay.list(1),
  today: '2026-01-15',
  onRangeChange: () => undefined,
}))

// ---------------------------------------------------------------- merge queue

export const buildMergeGraphNode = defineFixture<MergeGraphNodeItem>((i) => ({
  ref: `agrippa-io/react-components#${200 + i}`,
  kind: 'pr',
  url: `https://example.test/pr/${200 + i}`,
  state: i === 1 ? 'merging' : 'blocked',
  reason: i === 1 ? 'merging now' : `waits for #${200 + i - 1}`,
  position: i === 1 ? 1 : null,
  epicKey: 'design-system-tracker-1',
  itemKey: `3.${i}`,
  inQueue: true,
}))

export const buildMergeGraphModel = defineFixture<MergeGraphModel>(() => {
  const nodes = buildMergeGraphNode.list(3)
  return {
    nodes,
    edges: [
      { dependent: nodes[1]!.ref, precondition: nodes[0]!.ref, met: false },
      { dependent: nodes[2]!.ref, precondition: nodes[1]!.ref, met: true },
    ],
    chains: [{ refs: nodes.map((n) => n.ref), waitingFor: [] }],
  }
})

export const buildMergeGraphProps = defineFixture<MergeGraphProps>(() => ({
  graph: buildMergeGraphModel({}, 1),
}))

export const buildMergeGraphViewModel = defineFixture<MergeGraphViewModel>(() => ({
  ...buildMergeGraphModel({}, 1),
  mode: 'on',
  stale: false,
  counts: { byState: { merging: 1, blocked: 2 }, withoutEdge: 1 },
}))

export const buildMergeGraphViewProps = defineFixture<MergeGraphViewProps>(() => ({
  graph: buildMergeGraphViewModel({}, 1),
  filter: {},
  onFilterChange: () => undefined,
  repos: ['agrippa-io/react-components'],
  epics: ['design-system-tracker-1'],
  onShowLanes: () => undefined,
}))

export const buildMergeQueuePr = defineFixture<MergeQueuePrItem>((i) => ({
  pr: `agrippa-io/react-components#${200 + i}`,
  url: `https://example.test/pr/${200 + i}`,
  state: i === 1 ? 'next' : 'blocked',
  reason: i === 1 ? 'first in line' : `waits for #${200 + i - 1}`,
  epicKey: 'design-system-tracker-1',
  itemKey: `3.${i}`,
  position: i === 1 ? 1 : null,
  since: minutesAgo(10 * i),
  waitsFor: i === 1 ? [] : [`agrippa-io/react-components#${200 + i - 1}`],
  ci:
    i === 1
      ? {
          state: 'running',
          host: 'dev-laptop',
          timing: '4 min so far · about 2 min left',
          percent: 60,
          overdue: false,
          farBack: false,
          place: '',
          ahead: 0,
          words: 'ci-local running on dev-laptop, 4 min so far, about 2 min left',
          tests: { passed: 120, failed: 1, skipped: 2, done: 123, total: 200 },
        }
      : null,
}))

export const buildMergeQueueLane = defineFixture<MergeQueueLaneItem>(() => ({
  repo: 'agrippa-io/react-components',
  prs: buildMergeQueuePr.list(2),
  hold: null,
}))

export const buildMergeQueueModel = defineFixture<MergeQueueModel>(() => ({
  mode: 'on',
  stale: false,
  lanes: [buildMergeQueueLane({}, 1)],
}))

export const buildMergeQueuePanelProps = defineFixture<MergeQueuePanelProps>(() => ({
  queue: buildMergeQueueModel({}, 1),
  now: NOW,
}))

// ---------------------------------------------------------------- play all

export const buildPlayAllRow = defineFixture<PlayAllRow>((i) => ({
  key: `epic-${i}`,
  title: `Epic ${i}`,
  note: 'starts now',
  checked: i % 2 === 1,
  disabled: false,
  error: null,
}))

export const buildPlayAllButtonProps = defineFixture<PlayAllButtonProps>(() => ({
  count: 2,
  total: 3,
  checking: false,
  onClick: () => undefined,
}))

export const buildPlayAllDialogProps = defineFixture<PlayAllDialogProps>(() => ({
  open: true,
  rows: buildPlayAllRow.list(3),
  confirmLabel: 'Play 2 epics',
  confirmDisabled: false,
  pending: false,
  recommended: true,
  onRecommendedChange: () => undefined,
  onToggle: () => undefined,
  onConfirm: () => undefined,
  onClose: () => undefined,
}))

// ---------------------------------------------------------------- work graph

export const buildWorkGraphNode = defineFixture<WorkGraphNodeItem>((i) => ({
  key: String(i).padStart(2, '0'),
  title: `Slice ${i}`,
  status: i === 1 ? 'done' : 'planned',
  stage: i,
  dependsOn: i > 1 ? [String(i - 1).padStart(2, '0')] : [],
  ready: i === 2,
}))

export const buildWorkGraphModel = defineFixture<WorkGraphModel>(() => ({
  nodes: buildWorkGraphNode.list(3),
  edges: [
    { from: '01', to: '02', transitive: false },
    { from: '02', to: '03', transitive: false },
  ],
  stages: [
    { stage: 1, mode: 'serial', status: 'done', slices: ['01'] },
    { stage: 2, mode: 'serial', status: 'planned', slices: ['02'] },
    { stage: 3, mode: 'serial', status: 'planned', slices: ['03'] },
  ],
}))

export const buildWorkGraphActivity = defineFixture<WorkGraphActivityModel>(() => ({
  progress: { closed: 2, inProgress: 1, blocked: 0, total: 4 },
  signal: { kind: 'working', steps: ['3.1'], sessions: 1 },
  metrics: {
    percent: 50,
    estimateMinutes: 240,
    remainingMinutes: 90,
    elapsedMinutes: 120,
    over: false,
    criteria: { done: 3, total: 4 },
    changes: { done: 2, total: 5, failing: 0 },
    tests: { passing: 8, failing: 1, total: 10 },
  },
}))

export const buildWorkGraphPriority = defineFixture<WorkGraphPriorityItem>((i) => ({
  key: String(i).padStart(2, '0'),
  title: `Epic ${i}`,
  status: 'planned',
  rank: i,
  stage: i,
  blockers: i > 1 ? [String(i - 1).padStart(2, '0')] : [],
  dependents: i < 3 ? [String(i + 1).padStart(2, '0')] : [],
}))

export const buildWorkGraphProps = defineFixture<WorkGraphProps>(() => ({
  graph: buildWorkGraphModel({}, 1),
  hrefs: { '01': '/stages/x:01' },
  activity: { '02': buildWorkGraphActivity({}, 1) },
  reorder: {
    entries: buildWorkGraphPriority.list(3),
    layout: [['01'], ['02'], ['03']],
    deniedReason: null,
  },
  onReorder: () => undefined,
}))

// ---------------------------------------------------------------- proposals

export const buildProposalCardItem = defineFixture<ProposalCardItem>((i) => ({
  id: fixtureId('proposal', i),
  title: `Proposal ${i}`,
  status: 'done',
  createdAt: minutesAgo(600 * i),
  finishedAt: minutesAgo(590 * i),
  progress: null,
  error: null,
  summary: 'Most repos pass; testing needs work.',
  score: 72,
  recommendations: { total: 9, high: 3 },
}))

export const buildProposalCardProps = defineFixture<ProposalCardProps>(() => ({
  proposal: buildProposalCardItem({}, 1),
}))

export const buildProposalProgressBarProps = defineFixture<ProposalProgressBarProps>(() => ({
  progress: { phase: 'auditing', done: 4, total: 10, current: 'react-components' },
  label: 'Generating proposal',
}))

export const buildRecommendation = defineFixture<RecommendationItem>((i) => ({
  id: fixtureId('rec', i),
  category: 'testing',
  area: 'Coverage',
  priority: i === 1 ? 'high' : i === 2 ? 'medium' : 'low',
  title: `Raise coverage ${i}`,
  rationale: 'Coverage gates keep regressions out.',
  repos: Array.from({ length: 8 }, (_, k) => `repo-${k + 1}`),
  steps: ['Add a coverage gate', 'Fix the gaps'],
}))

export const buildRecommendationCardProps = defineFixture<RecommendationCardProps>(() => ({
  rec: buildRecommendation({}, 1),
}))

export const buildProposalReportModel = defineFixture<ProposalReportModel>(() => ({
  counts: { services: 2, apps: 1, packages: 1 },
  categories: [
    {
      category: 'operations',
      label: 'Operational excellence',
      score: 80,
      areas: [
        { area: 'Deploy', score: 90 },
        { area: 'Alerts', score: 60 },
      ],
    },
    { category: 'testing', label: 'Testing', score: 45, areas: [{ area: 'Coverage', score: 45 }] },
    {
      category: 'documentation',
      label: 'Documentation',
      score: 20,
      areas: [{ area: 'README', score: 20 }],
    },
  ],
  checks: [
    {
      id: 'deploy',
      category: 'operations',
      area: 'Deploy',
      label: 'Deploy manifest',
      kinds: ['service', 'app'],
    },
    { id: 'alerts', category: 'operations', area: 'Alerts', label: 'Alerts', kinds: ['service'] },
  ],
  recommendations: buildRecommendation.list(3),
  repos: [
    {
      name: 'node-service-gateway',
      path: '/ws/node-service-gateway',
      kind: 'service',
      score: 80,
      ref: 'develop',
      commit: 'abcdef1234567',
      truncated: true,
      checks: [
        { id: 'deploy', status: 'pass', evidence: 'deploy.yaml found' },
        { id: 'alerts', status: 'partial', evidence: 'one rule' },
      ],
      exempt: [],
    },
    {
      name: 'react-components',
      path: '/ws/react-components',
      kind: 'app',
      score: 60,
      ref: 'develop',
      commit: null,
      truncated: false,
      checks: [],
      exempt: [{ check: 'deploy', reason: 'Storybook only' }],
    },
  ],
  skipped: [{ path: '/ws/.epic-runs/x', detail: 'A linked worktree' }],
}))

export const buildProposalReportProps = defineFixture<ProposalReportProps>(() => ({
  report: buildProposalReportModel({}, 1),
}))

export const buildProposalDiffModel = defineFixture<ProposalDiffModel>(() => ({
  score: { from: 60, to: 72, change: 12 },
  categories: [
    {
      category: 'testing',
      label: 'Testing',
      from: 40,
      to: 45,
      change: 5,
      areas: [
        { area: 'Coverage', from: 40, to: 45, change: 5 },
        { area: 'E2E', from: 10, to: 10, change: 0 },
      ],
    },
    {
      category: 'documentation',
      label: 'Documentation',
      from: 30,
      to: null,
      change: -30,
      areas: [],
    },
  ],
  recommendations: { from: 12, to: 9, added: 1, removed: 4 },
  reposAdded: ['node-service-new'],
  reposRemoved: ['node-service-old'],
  repos: [
    {
      name: 'react-components',
      kind: 'app',
      from: 50,
      to: 60,
      change: 10,
      checks: [{ id: 'deploy', label: 'Deploy manifest', from: 'missing', to: 'pass' }],
    },
  ],
}))

export const buildProposalDiffViewProps = defineFixture<ProposalDiffViewProps>(() => ({
  diff: buildProposalDiffModel({}, 1),
}))

export const buildProposalOption = defineFixture<ProposalOptionItem>((i) => ({
  id: fixtureId('proposal', i),
  createdAt: minutesAgo(600 * i),
  status: 'done',
  score: 60 + i,
}))

export const buildProposalCompareProps = defineFixture<ProposalCompareProps>(() => ({
  current: { id: fixtureId('proposal', 1), createdAt: minutesAgo(600) },
  proposals: buildProposalOption.list(3),
  otherId: fixtureId('proposal', 2),
  onOtherChange: () => undefined,
  diff: buildProposalDiffModel({}, 1),
  loading: false,
  error: null,
}))

// ---------------------------------------------------------------- merge edges (step page)

export const buildMergeEdgesPr = defineFixture<MergeEdgesPrItem>((i) => ({
  ref: `agrippa-io/react-components#${200 + i}`,
  self: {
    label: `react-components#${200 + i}`,
    url: `https://example.test/pr/${200 + i}`,
    state: 'blocked',
  },
  reason: `waits for #${199 + i}`,
  waits: [
    {
      dependent: `agrippa-io/react-components#${200 + i}`,
      precondition: `agrippa-io/react-components#${199 + i}`,
      other: {
        label: `react-components#${199 + i}`,
        url: `https://example.test/pr/${199 + i}`,
        state: 'next',
      },
      met: false,
      source: 'pr body',
      verified: true,
    },
  ],
  holds: [
    {
      dependent: `agrippa-io/react-epic-tracker#${300 + i}`,
      precondition: `agrippa-io/react-components#${200 + i}`,
      other: { label: `react-epic-tracker#${300 + i}`, url: null, state: null },
      met: false,
      source: 'manual',
      verified: false,
    },
  ],
}))

export const buildMergeEdgesSectionProps = defineFixture<MergeEdgesSectionProps>(() => ({
  prs: buildMergeEdgesPr.list(2),
  onAdd: () => undefined,
  onRemove: () => undefined,
}))
