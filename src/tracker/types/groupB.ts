// View models of the runs, CI queue, merge queue, work graph and proposal panels
// (design-system-tracker-1 3.1, group B). Plain and serialisable: built from what a
// component reads, not from an API type. Times are ISO strings; a component that
// computes from a time takes `now` as an ISO string too.

import type { ReactNode } from 'react'
import type { StageRefItem, StatusKey, StepRefItem, TallyModel, ToneKey } from './common'

// ---------------------------------------------------------------- runs

/** A run's state. */
export type RunStateKey = 'running' | 'finished' | 'failed'

/** A job's state. */
export type JobStateKey = 'pending' | 'running' | 'finished' | 'failed'

/** What a run control does. */
export type RunActionKey = 'start' | 'stop' | 'restart' | 'terminate'

/** The jobs of a run by state. */
export interface RunJobCounts {
  pending: number
  running: number
  finished: number
  failed: number
}

/** One run in the runs table and the active runs list. */
export interface RunRow {
  id: string
  /** Every epic the run orchestrates. */
  epics: string[]
  state: RunStateKey
  jobs: RunJobCounts
  /** ISO; when the run started. */
  createdAt: string
  /** ISO; null while it goes on (the duration is then measured to `now`). */
  finishedAt: string | null
  actor: string
  /** The run unblocks a waiting epic on review, not on done. */
  unblockOnReview: boolean
}

/** One running run of an epic. */
export type ActiveRunItem = RunRow

export interface ActiveRunsProps {
  /** The epic the list belongs to; it is left out of "with ...". */
  epicKey: string
  runs: ActiveRunItem[]
  /** ISO; the clock "so far" is measured to. */
  now: string
  className?: string
}

export interface RunsTableProps {
  runs: RunRow[]
  /** ISO; the clock a running run's duration is measured to. */
  now: string
  className?: string
}

/** The run groups of the Shell tab. */
export type RunGroupKey = 'blocked' | 'running' | 'idle' | 'complete'

/** One run in the Shell tab's master list. */
export interface RunShellEntryItem {
  id: string
  /** ISO; "started 3m ago" is measured from it. */
  createdAt: string
  pillLabel: string
  pillTone: ToneKey
  /** "3 sessions · 2 open", or "2/5 jobs finished". */
  detail: string
}

export interface RunShellListProps {
  groups: Record<RunGroupKey, RunShellEntryItem[]>
  selectedId: string | null
  onSelect: (runId: string) => void
  /** ISO; the clock "started" is measured to. */
  now?: string
  className?: string
}

export interface RunControlsProps {
  available: Record<RunActionKey, boolean>
  pending?: boolean
  error?: string | null
  onAction: (action: RunActionKey) => void
  onDismissError?: () => void
  /** Why the user may not operate; every control is off and the note says why. */
  deniedReason?: string | null
  className?: string
}

/** The filters of the runs list. */
export interface RunFilterModel {
  state?: RunStateKey
  epic?: string
}

export interface RunFiltersProps {
  value: RunFilterModel
  onChange: (next: RunFilterModel) => void
  /** Epic keys to offer in the picker. */
  epics: string[]
  className?: string
}

/** A link listed under a step or stage. */
export interface JobLinkItem {
  kind: 'pr' | 'release' | 'doc' | 'other'
  label: string
  url: string
  state?: string | null
}

/** What JobDetail reads of the job itself. */
export interface JobDetailModel {
  id: string
  /** The name shown as the heading, e.g. `3.1` or `stage shell 03`. */
  name: string
  kind: 'stage' | 'step'
  state: JobStateKey
  epicKey: string
  sliceKey: string
  itemKey: string | null
  attempts: number
  pid: number | null
  exitCode: number | null
  error: string | null
  startedAt: string | null
  heartbeatAt: string | null
  finishedAt: string | null
  lastLog: string[]
}

/** One attempt of a job. */
export interface JobAttemptItem {
  /** 1-based. */
  number: number
  state: Exclude<JobStateKey, 'pending'>
  startedAt: string | null
  /** ISO; null while it goes on (measured to `now`). */
  endedAt: string | null
  exitCode: number | null
  error: string | null
}

/** The step a step job works on. */
export interface JobTargetStep extends StepRefItem {
  result: string | null
  links: JobLinkItem[]
}

/** The slice a stage job works on. */
export interface JobTargetSlice extends StageRefItem {
  stepCount: number
  links: JobLinkItem[]
}

/** The slice and step a job works on; `null` where the epic's report lacks them. */
export interface JobTargetModel {
  slice: JobTargetSlice | null
  item: JobTargetStep | null
}

export interface JobDetailProps {
  runId: string
  /** `null` when the run has no job with the selected id. */
  job: JobDetailModel | null
  attempts: JobAttemptItem[]
  target: JobTargetModel
  /** ISO; the clock a running attempt is measured to. */
  now: string
  className?: string
}

/** One job card of the run graph. */
export interface RunGraphJobItem {
  id: string
  /** The step key; null for a stage shell. */
  itemKey: string | null
  state: JobStateKey
  attempts: number
  error: string | null
  /** The job's latest log line. */
  lastLogLine: string | null
}

/** One slice card of the run graph. */
export interface RunGraphSliceItem {
  sliceKey: string
  title: string | null
  state: JobStateKey
  /** False for a ghost: an open slice the run has not queued yet. */
  queued: boolean
  /** Prerequisite slices among those drawn. */
  after: string[]
  stageJob: RunGraphJobItem | null
  steps: RunGraphJobItem[]
}

/** A stage column of the run graph; `stage: null` holds the slices the work graph does not place. */
export interface RunGraphColumnItem {
  stage: number | null
  mode: 'serial' | 'parallel' | null
  slices: RunGraphSliceItem[]
}

/** A slice edge: `to` waits for `from`. */
export interface RunGraphEdgeItem {
  from: string
  to: string
}

/** One epic of the run graph. */
export interface RunGraphEpicModel {
  epicKey: string
  columns: RunGraphColumnItem[]
  edges: RunGraphEdgeItem[]
}

export interface RunGraphProps {
  graphs: RunGraphEpicModel[]
  runId: string
  /** The job whose detail is open. */
  selectedJobId?: string
  className?: string
}

/** Whether the page receives live updates. */
export type LiveStateKey = 'connecting' | 'live' | 'offline'

export interface LiveIndicatorProps {
  state: LiveStateKey
  /** ISO; when the epic last changed. */
  updatedAt?: string
  className?: string
}

// ---------------------------------------------------------------- CI queue

/** What a queued run belongs to, when a live session works in its checkout. */
export interface CiQueueOwnerItem {
  epicKey: string
  sliceKey: string | null
  itemKey: string | null
}

/** The tests a run has executed so far. */
export interface CiQueueTestsModel {
  passed: number
  failed: number
  skipped: number
  /** Passed, failed and skipped together. */
  done: number
  /** How many the run should reach; null before a run of the repo passed. */
  total: number | null
}

/** One run in the ci-local queue. */
export interface CiQueueRow {
  id: string
  /** 1-based place. */
  position: number
  state: 'running' | 'waiting'
  owner: CiQueueOwnerItem | null
  repoName: string
  worktree: string
  /** "running for 4m, about 2m left": display-ready. */
  timing: string
  /** How far along; null without an estimate. */
  percent: number | null
  /** Running for longer than its estimate. */
  overdue: boolean
  /** The run has an estimate. */
  estimated: boolean
  /** Null while it waits, and for a run that reports none. */
  tests: CiQueueTestsModel | null
}

/** The queue in one line. */
export interface CiQueueSummaryModel {
  running: number
  waiting: number
  /** "Clears in about 6m" or "Clears any moment"; null with no estimate. */
  clearsLabel: string | null
  /** The passed and failed counts of the running runs; null when none reports. */
  tests: { passed: number; failed: number } | null
}

export interface CiQueuePanelModel {
  host: string
  /** Runs at once; 0 is no limit. */
  parallel: number
  runner: string
  /** The runner has not reported for a while. */
  stale: boolean
  /** ISO. */
  reportedAt: string
  summary: CiQueueSummaryModel
  rows: CiQueueRow[]
}

export interface CiQueuePanelProps {
  queue: CiQueuePanelModel
  className?: string
}

// ---------------------------------------------------------------- contributions

/** The kinds of delivered work the contribution graph counts. */
export type ContributionKind =
  | 'pr_commit'
  | 'pr_merge'
  | 'epic_created'
  | 'plan_change'
  | 'epic_completed'
  | 'slice_completed'
  | 'step_completed'
  | 'deployment'
  | 'npm_approval'

/** The periods the graph can span. */
export type ContributionRangeKind = 'ytd' | 'year' | 'month' | 'week'

export interface ContributionRange {
  kind: ContributionRangeKind
  /** Inclusive local calendar days, YYYY-MM-DD. */
  from: string
  to: string
  /** "2026 so far", "the last 12 months", "2025", "November 2026", "Week of Nov 15, 2026". */
  label: string
  /** The calendar year a `year` range covers; absent when it is the last 12 months. */
  year?: number
}

/** One day's count; `kinds` may be missing from a service that predates the breakdown. */
export interface ContributionDayItem {
  /** YYYY-MM-DD. */
  date: string
  count: number
  kinds?: Partial<Record<ContributionKind, number>>
}

/** A day lost to the AI credit limit. */
export interface ContributionLimitDayItem {
  /** YYYY-MM-DD. */
  date: string
  note: string | null
}

export interface ContributionGraphProps {
  range: ContributionRange
  days: ContributionDayItem[]
  limitDays?: ContributionLimitDayItem[]
  /** The calendar years with contributions: the Year menu lists these after the last 12 months. */
  years?: readonly number[]
  /** YYYY-MM-DD or ISO; the last day that counts, later ones are faded. */
  today: string
  /** `year` comes only with `'year'`: the calendar year picked, or undefined for the last 12 months. */
  onRangeChange: (kind: ContributionRangeKind, year?: number) => void
  loading?: boolean
  className?: string
}

// ---------------------------------------------------------------- merge queue

/** A PR's place in the merge queue. */
export type MergeStateKey =
  | 'waiting_checks'
  | 'blocked'
  | 'ready'
  | 'next'
  | 'merging'
  | 'failed'
  | 'merged'
  | 'closed'

/** How the runner merges by the graph. */
export type MergeModeKey = 'on' | 'observe' | 'off'

/** A node: a PR, or a package version that only serves as a precondition. */
export interface MergeGraphNodeItem {
  /** `owner/repo#n` or `@agrippa-io/x@1.2.0`. */
  ref: string
  kind: 'pr' | 'package'
  url: string | null
  /** `unknown` until the runner has read a precondition that sits in no queue. */
  state: MergeStateKey | 'unknown'
  reason: string
  position: number | null
  epicKey: string | null
  itemKey: string | null
  /** In a repository's queue, or only a precondition. */
  inQueue: boolean
}

/** `dependent` merges only after `precondition`. */
export interface MergeGraphEdgeItem {
  dependent: string
  precondition: string
  met: boolean
}

/** A connected group: its PRs in merge order and the unmet preconditions at its start. */
export interface MergeGraphChainItem {
  refs: string[]
  waitingFor: string[]
}

/** The nodes, edges and chains the drawing lays out. */
export interface MergeGraphModel {
  nodes: MergeGraphNodeItem[]
  edges: MergeGraphEdgeItem[]
  chains: MergeGraphChainItem[]
}

export interface MergeGraphProps {
  graph: MergeGraphModel
  eyebrow?: string
  title?: string
  /** The selected node; without it the graph keeps its own selection. */
  selected?: string | null
  onSelect?: (ref: string | null) => void
  className?: string
}

/** The filters of the Graph tab. */
export interface MergeFilterModel {
  repo?: string
  epic?: string
  state?: MergeStateKey
}

/** The graph with what the Graph tab shows around it. */
export interface MergeGraphViewModel extends MergeGraphModel {
  mode: MergeModeKey
  /** The runner has not reported for over 2 min. */
  stale: boolean
  counts: {
    byState: Partial<Record<MergeStateKey | 'unknown', number>>
    /** PRs with no edge: not drawn. */
    withoutEdge: number
  }
}

export interface MergeGraphViewProps {
  graph: MergeGraphViewModel
  filter: MergeFilterModel
  onFilterChange: (next: MergeFilterModel) => void
  repos: string[]
  epics: string[]
  onShowLanes: () => void
  className?: string
}

/** One PR in a lane. */
export interface MergeQueuePrItem {
  /** `owner/repo#n`. */
  pr: string
  url: string
  state: MergeStateKey
  reason: string
  epicKey: string | null
  itemKey: string | null
  /** 1-based; null for a PR that holds no place. */
  position: number | null
  /** ISO; when it entered `state`. */
  since: string
  /** The unmet preconditions it waits for. */
  waitsFor: string[]
  /** Its ci-local run; `null` when there is nothing to say (no run and none is missed). */
  ci?: MergeQueuePrCiModel | null
}

/** The ci-local run of a PR, shown under its row. */
export interface MergeQueuePrCiModel {
  /** `none`: the PR needs a run and nothing is working on one. */
  state: 'running' | 'waiting' | 'none'
  /** The machine the run is on; empty for `none`. */
  host: string
  /** "running for 4m, about 2m left": display-ready; empty for `none`. */
  timing: string
  /** How far along; null without an estimate. */
  percent: number | null
  overdue: boolean
  /** Waiting, with runs ahead and not starting soon: the PR waits for the machine, not its checks. */
  farBack: boolean
  /** "next in line", "3rd in line"; empty unless waiting. */
  place: string
  /** Runs that get a slot first; 0 unless waiting. */
  ahead: number
  /** The whole state in words, for screen readers. */
  words: string
  /** Null while waiting, and for a run that reports none. */
  tests: CiQueueTestsModel | null
}

/** What holds a lane, read from its head: a few words for its header and one sentence. */
export interface MergeLaneHoldItem {
  kind: 'no_run' | 'far_back' | 'checks' | 'edge' | 'failed'
  /** The PR at the head of the lane, `owner/repo#n`. */
  pr: string
  label: string
  text: string
  /** `checks` is the queue working as it should; the others need a look. */
  attention: boolean
}

/** One repository's PRs in merge order. */
export interface MergeQueueLaneItem {
  repo: string
  prs: MergeQueuePrItem[]
  /** What keeps the lane from merging; null when nothing does. */
  hold?: MergeLaneHoldItem | null
}

export interface MergeQueueModel {
  mode: MergeModeKey
  stale: boolean
  lanes: MergeQueueLaneItem[]
}

export interface MergeQueuePanelProps {
  queue: MergeQueueModel
  /** ISO; the clock "for 4m" is measured to. */
  now: string
  className?: string
}

// ---------------------------------------------------------------- play all

/** One open epic in the play dialog. */
export interface PlayAllRow {
  key: string
  title: string
  /** What ticking it does, or why it cannot be changed. */
  note: string
  /** Autopilot may pick the epic up. */
  checked: boolean
  disabled: boolean
  /** Why starting it failed. */
  error: string | null
}

export interface PlayAllButtonProps {
  /** Epics that can start now. */
  count: number
  /** Open epics the dialog lists. */
  total: number
  /** Their sessions are still loading. */
  checking: boolean
  onClick: () => void
  className?: string
}

export interface PlayAllDialogProps {
  open: boolean
  rows: PlayAllRow[]
  confirmLabel: string
  confirmDisabled: boolean
  pending: boolean
  /** On: a question a person need not settle takes its recommended answer. */
  recommended: boolean
  onRecommendedChange: (on: boolean) => void
  onToggle: (key: string, checked: boolean) => void
  onConfirm: () => void
  onClose: () => void
  className?: string
}

// ---------------------------------------------------------------- work graph

export interface WorkGraphNodeItem {
  key: string
  title: string
  status: StatusKey
  /** 1-based; nodes of one stage do not depend on each other. */
  stage: number
  dependsOn: string[]
  /** Open with every prerequisite closed: can start now. */
  ready: boolean
}

export interface WorkGraphEdgeItem {
  /** Prerequisite. */
  from: string
  /** Node that waits for it. */
  to: string
  /** Implied by a longer path; the drawing may omit it. */
  transitive: boolean
}

export interface WorkGraphStageItem {
  stage: number
  mode: 'serial' | 'parallel'
  status: StatusKey
  /** Node keys. */
  slices: string[]
}

export interface WorkGraphModel {
  nodes: WorkGraphNodeItem[]
  edges: WorkGraphEdgeItem[]
  stages: WorkGraphStageItem[]
}

/** What a card says about the work going on in it. */
export type WorkGraphSignalKind = 'needs_input' | 'awaiting_merge' | 'working' | 'idle'

export interface WorkGraphSignalItem {
  kind: WorkGraphSignalKind
  /** The steps it is about. */
  steps: string[]
  /** Step sessions working on it now. */
  sessions: number
}

/** The stage page's figures on a card. */
export interface WorkGraphMetricsModel {
  /** 0-100. */
  percent: number
  estimateMinutes: number | null
  remainingMinutes: number | null
  elapsedMinutes: number | null
  /** It has taken longer than the whole estimate. */
  over: boolean
  criteria: (TallyModel & { failing?: number }) | null
  changes: (TallyModel & { failing?: number }) | null
  tests: { passing: number; failing: number; total: number } | null
}

export interface WorkGraphActivityModel {
  progress: { closed: number; inProgress: number; blocked: number; total: number } | null
  signal: WorkGraphSignalItem | null
  metrics?: WorkGraphMetricsModel | null
}

/** One epic in the order of work. */
export interface WorkGraphPriorityItem {
  key: string
  title: string
  status: StatusKey
  /** 1-based place in the order. */
  rank: number
  /** 1-based stage. */
  stage: number
  /** Open epics it waits for: they stay in earlier stages. */
  blockers: string[]
  /** Open epics that wait for it: they stay in later stages. */
  dependents: string[]
}

/** Arranging the nodes in stages. */
export interface WorkGraphReorderModel {
  /** Every node in order with its stage. */
  entries: WorkGraphPriorityItem[]
  /** The stages, each the keys of its nodes in order (empty stages kept). */
  layout: string[][]
  /** Why the user may not reorder, or `null`. */
  deniedReason?: string | null
}

export interface WorkGraphProps {
  graph: WorkGraphModel
  eyebrow?: string
  title?: string
  /** Shown under the summary. */
  description?: string
  /** Node key to the link of what it stands for. */
  hrefs?: Partial<Record<string, string>>
  /** Per node key: step progress and its signal. */
  activity?: Partial<Record<string, WorkGraphActivityModel>>
  reorder?: WorkGraphReorderModel
  onReorder?: (layout: string[][]) => void
  className?: string
}

// ---------------------------------------------------------------- proposals

/** The three areas a proposal scores. */
export type ProposalCategoryKey = 'operations' | 'testing' | 'documentation'

export type RepoKindKey = 'app' | 'service' | 'package'

export type ProposalPriorityKey = 'high' | 'medium' | 'low'

/** A check's outcome for one repo. */
export type CheckStatusKey = 'pass' | 'partial' | 'missing'

/** A running proposal's progress. */
export interface ProposalProgressModel {
  phase: 'queued' | 'scanning' | 'auditing' | 'saving'
  done: number
  total: number
  current: string | null
}

/** One proposal in the list. */
export interface ProposalCardItem {
  id: string
  /** Display-ready (a dated fallback when the proposal has none). */
  title: string
  status: 'running' | 'done' | 'failed'
  /** ISO. */
  createdAt: string
  /** ISO; null while it runs. */
  finishedAt: string | null
  progress: ProposalProgressModel | null
  error: string | null
  summary: string
  /** 0-100; null until done. */
  score: number | null
  recommendations: { total: number; high: number } | null
}

export interface ProposalCardProps {
  proposal: ProposalCardItem
  className?: string
}

export interface ProposalProgressBarProps {
  progress: ProposalProgressModel | null
  label: string
  className?: string
}

/** One recommendation. */
export interface RecommendationItem {
  id: string
  category: ProposalCategoryKey
  area: string
  priority: ProposalPriorityKey
  title: string
  rationale: string
  repos: string[]
  steps: string[]
}

export interface RecommendationCardProps {
  rec: RecommendationItem
  className?: string
}

export interface ProposalCategoryItem {
  category: ProposalCategoryKey
  label: string
  /** 0-100. */
  score: number
  areas: { area: string; score: number }[]
}

export interface ProposalCheckItem {
  id: string
  category: ProposalCategoryKey
  area: string
  label: string
  /** The repo kinds the check applies to. */
  kinds: RepoKindKey[]
}

export interface ProposalRepoItem {
  name: string
  path: string
  kind: RepoKindKey
  /** 0-100. */
  score: number
  ref: string
  commit: string | null
  /** The file cap was reached: some files were not read. */
  truncated: boolean
  checks: { id: string; status: CheckStatusKey; evidence: string }[]
  /** Checks the repo leaves out of its score, with the reason. */
  exempt: { check: string; reason: string }[]
}

export interface ProposalSkippedItem {
  path: string
  detail: string
}

/** A whole proposal. */
export interface ProposalReportModel {
  counts: { services: number; apps: number; packages: number }
  categories: ProposalCategoryItem[]
  checks: ProposalCheckItem[]
  recommendations: RecommendationItem[]
  repos: ProposalRepoItem[]
  skipped: ProposalSkippedItem[]
}

export interface ProposalReportProps {
  report: ProposalReportModel
  className?: string
}

/** A check's state in a comparison. */
export type DiffCheckStateKey = CheckStatusKey | 'exempt' | 'absent'

/** What changed between two proposals. */
export interface ProposalDiffModel {
  score: { from: number | null; to: number | null; change: number }
  categories: {
    category: ProposalCategoryKey
    label: string
    from: number | null
    to: number | null
    change: number
    areas: { area: string; from: number | null; to: number | null; change: number }[]
  }[]
  /** How many recommendations before and after, and how many came and went. */
  recommendations: { from: number; to: number; added: number; removed: number }
  reposAdded: string[]
  reposRemoved: string[]
  repos: {
    name: string
    kind: RepoKindKey
    from: number | null
    to: number | null
    change: number
    checks: { id: string; label: string; from: DiffCheckStateKey; to: DiffCheckStateKey }[]
  }[]
}

export interface ProposalDiffViewProps {
  diff: ProposalDiffModel
  className?: string
}

/** A proposal offered in "Compare with". */
export interface ProposalOptionItem {
  id: string
  /** ISO. */
  createdAt: string
  status: 'running' | 'done' | 'failed'
  /** 0-100; null until done. */
  score: number | null
}

export interface ProposalCompareProps {
  /** The proposal on the page. */
  current: { id: string; createdAt: string }
  proposals: ProposalOptionItem[]
  /** The chosen one ('' for none). */
  otherId: string
  onOtherChange: (id: string) => void
  /** The comparison, once loaded. */
  diff?: ProposalDiffModel | null
  loading?: boolean
  error?: string | null
  className?: string
}

// ---------------------------------------------------------------- merge edges (step page)

/** A PR or package at the other end of an edge. */
export interface MergeEdgeRefItem {
  /** The ref without `agrippa-io/`. */
  label: string
  /** Where it opens; null for a package or a PR the runner does not know. */
  url: string | null
  /** Null when the runner has no node for it. */
  state: MergeStateKey | 'unknown' | null
}

/** One edge of a PR: the ref at the other end and what is known of it. */
export interface MergeEdgeItem {
  /** The dependent PR, `owner/repo#n`: the argument of a removal. */
  dependent: string
  /** The precondition, as typed in an add. */
  precondition: string
  other: MergeEdgeRefItem
  met: boolean
  /** "manual", "pr body": where the edge came from, display-ready. */
  source: string
  verified: boolean
}

/** One PR of the step with the edges it waits on and holds back. */
export interface MergeEdgesPrItem {
  /** `owner/repo#n`. */
  ref: string
  self: MergeEdgeRefItem
  reason: string
  waits: MergeEdgeItem[]
  holds: MergeEdgeItem[]
}

export interface MergeEdgesSectionProps {
  prs: MergeEdgesPrItem[]
  /** The graph drawing of the step's chains (the app passes its own drawing). */
  graph?: ReactNode
  /** Why the user may not add or remove edges; every control is off and the tooltip says it. */
  deniedReason?: string | null
  /** An add or remove is running. */
  pending?: boolean
  error?: string | null
  /** Resolves once the edge is added; the form then clears. */
  onAdd: (pr: string, target: string) => Promise<unknown> | void
  onRemove: (pr: string, target: string) => void
  className?: string
}
