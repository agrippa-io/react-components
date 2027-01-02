// View models for the epic, stage and step panels (design-system-tracker-1 3.1, group A).
// Each type holds what the panel reads, not what the API sends (D3). Durations a panel
// only shows are display-ready strings; times it computes with (count-downs, "ago",
// over-estimate) stay raw: ISO timestamps, minutes. Plain and serialisable.

import type { ReactNode } from 'react'
import type { StageRefItem, StatusKey, StepRefItem, TallyModel, ToneKey } from './common'

/** A step named with the id its page lives at. */
export interface StepLinkRef {
  stepId: string
  key: string
}

/** A linked step (prerequisite, dependent, child): `StepRefItem` plus its page id. */
export interface StepRefListItem extends StepRefItem {
  stepId: string
  /** Where its page is, as the app builds it. */
  href: string
}

/** A linked stage (prerequisite, dependent): `StageRefItem` plus its page id. */
export interface StageRefListItem extends StageRefItem {
  stageId: string
  /** Where its page is, as the app builds it. */
  href: string
}

export interface StepRefListProps {
  label: string
  steps: StepRefListItem[]
  className?: string
}

export interface StageRefListProps {
  label: string
  stages: StageRefListItem[]
  className?: string
}

/** A PR, release, doc or other link of a step. */
export interface LinkItem {
  kind: 'pr' | 'release' | 'doc' | 'other'
  label: string
  url: string
  state?: string | null
}

// ---- Acceptance criteria, attention, links ----

export interface AcceptanceCriterionItem {
  text: string
  met: boolean
}

export interface AcceptanceCriteriaListProps {
  criteria: AcceptanceCriterionItem[]
  className?: string
}

/** One signal on a stage; the service orders them, most urgent first. */
export interface AttentionItem {
  code: string
  level: 'error' | 'warning' | 'info'
  /** Inline markdown. */
  message: string
  /** The page of the step the signal opens, when it has one. */
  href?: string | null
}

export interface AttentionPanelProps {
  items: AttentionItem[]
  className?: string
}

// ---- Epics ----

/** One epic in the list. */
export interface EpicCardItem {
  key: string
  title: string
  status: StatusKey
  /** Inline markdown; empty or null shows "No description". */
  description?: string | null
  /** ISO time of the last change (the card shows the date). */
  updatedAt: string
  slices: TallyModel
}

export interface EpicCardProps {
  epic: EpicCardItem
  className?: string
}

export interface EpicListProps {
  epics: EpicCardItem[]
  className?: string
}

/** What the filters read of an epic: its status, for the chip counts. */
export interface EpicFilterEpicItem {
  status: StatusKey
}

/** The filter state: free text and the statuses kept (empty keeps all). */
export interface EpicFilterModel {
  q: string
  status: StatusKey[]
}

export interface EpicFiltersProps {
  epics: EpicFilterEpicItem[]
  value: EpicFilterModel
  onChange: (next: EpicFilterModel) => void
  /** How many epics the filters keep. */
  shown: number
  className?: string
}

/** What a click on the play button does. */
export type EpicPlayAction = 'stop' | 'resume' | 'start' | 'waiting'

export interface EpicPlayButtonProps {
  /** Null while the epic's sessions load. */
  action: EpicPlayAction | null
  pending?: boolean
  error?: string | null
  onClick: () => void
  /** Why the user may not operate the epic; the button is off and says so. */
  deniedReason?: string | null
  className?: string
}

/** One epic in the priority order. */
export interface EpicPriorityItem {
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

/** The stages, each the keys of its epics in order (empty stages kept). */
export type EpicPriorityLayout = string[][]

export interface EpicPriorityListProps {
  /** Undefined while they load. */
  entries?: EpicPriorityItem[]
  layout?: EpicPriorityLayout
  onReorder: (layout: EpicPriorityLayout) => void
  deniedReason?: string | null
  saving?: boolean
  error?: string | null
  onDismissError?: () => void
  className?: string
}

// ---- User actions ----

/** The epic's user-step counts. */
export interface EpicUserActionsSummaryModel {
  open: number
  ready: number
  guideMissing: number
}

/** One open user step. */
export interface EpicUserActionItem {
  stepId: string
  key: string
  title: string
  /** Guide sections done of total; null with no guide sections. */
  guideProgress: TallyModel | null
  /** Display-ready: "Ready", "Waiting on 1.2". */
  readinessLabel: string
  readinessTone: ToneKey
}

/** The open user steps of one stage, ready ones first. */
export interface UserActionGroupItem {
  stageId: string
  key: string
  title: string
  ready: number
  actions: EpicUserActionItem[]
}

export interface EpicUserActionsProps {
  summary: EpicUserActionsSummaryModel
  groups: UserActionGroupItem[]
  loading?: boolean
  error?: string
  className?: string
}

// ---- Estimates ----

/** A model or effort the estimate can assume. */
export interface EstimateOptionItem {
  id: string
  name: string
  /** A line under the name in the menu (models). */
  note?: string
}

export interface EstimateControlsProps {
  model: string
  effort: string
  models: EstimateOptionItem[]
  efforts: EstimateOptionItem[]
  /** Display-ready: "12m". */
  perStepLabel: string
  onModelChange: (id: string) => void
  onEffortChange: (id: string) => void
  className?: string
}

/** The figures of the estimate panel. */
export interface EstimateSummaryModel {
  openEpics: number
  openSteps: number
  /** Display-ready: "3h 20m". */
  timeToComplete: string
}

/** The pace behind the estimate, for the footnote. */
export interface EstimateAssumptions {
  baseMinutesPerStep: number
  modelName: string
  modelFactor: number
  effortName: string
  effortFactor: number
}

export interface EstimateSummaryProps {
  summary: EstimateSummaryModel
  assumptions: EstimateAssumptions
  controls: EstimateControlsProps
  className?: string
}

/** A span of worked time. */
export interface WorkedSpanItem {
  from: string
  to: string
}

/** A step as the estimate chart reads it. */
export interface EstimateChartStepItem {
  key: string
  status: StatusKey
  startedAt: string | null
  finishedAt: string | null
  estimateMinutes: number | null
  /** Idle time left out; absent means all time from start to finish. */
  workedSpans?: WorkedSpanItem[]
}

/** A stage as the estimate chart reads it. */
export interface EstimateChartStageItem {
  key: string
  title: string
  status: StatusKey
  startedAt: string | null
  finishedAt: string | null
  estimateMinutes: number | null
  /** `stage`: the estimate is the stage's own; else the steps' sum. */
  estimateSource: 'stage' | 'steps'
  workedSpans?: WorkedSpanItem[]
  steps: EstimateChartStepItem[]
}

export interface EstimateChartProps {
  stages: EstimateChartStageItem[]
  /** ISO time of "now": unfinished work counts up to it. */
  now: string
  /** Minutes an unestimated step counts at (the planning pace). */
  paceMinutes: number
  /** Display-ready: "Claude Opus 5.5, medium effort". */
  paceName: string
  /** `epic`: every stage, a marker pair each. `stage`: one stage. */
  variant?: 'epic' | 'stage'
  className?: string
}

/** Time saved on finished work, in minutes. */
export interface TimeSavedModel {
  estimated: number
  actual: number
  /** `estimated - actual`. */
  saved: number
  /** Finished steps counted. */
  finished: number
}

export interface TimeSavedCardProps {
  value: TimeSavedModel
  /** Where the steps are, for the note: "in this epic". Leave out on a step's own page. */
  where?: string
  className?: string
}

// ---- Phase plan ----

/** The weights behind the recommended order, for the explanation. */
export interface PhaseWeightsModel {
  unlock: number
  leveragePerEpic: number
  progress: number
  review: number
  blocked: number
}

/** One epic in the recommended order. */
export interface PhaseCardItem {
  rank: number
  epic: { key: string; title: string; status: StatusKey }
  score: number
  /** 0 to 1: the share of slices done. */
  progress: number
  remainingSlices: number
  /** Plain-language reasons, most important first. */
  reasons: string[]
  /** It builds on an epic that builds on it. */
  circular: boolean
  /** The open steps to pick up. */
  next: StepRefItem[]
  /** Steps and display-ready time to complete, when the pace is known. */
  estimate?: { steps: number; timeLabel: string }
}

export interface PhaseCardProps {
  rec: PhaseCardItem
  className?: string
}

export interface PhasePlanModel {
  recommendations: PhaseCardItem[]
  /** Keys of the epics not ordered (done or left out). */
  closed: string[]
  weights: PhaseWeightsModel
}

export interface PhasePlanProps {
  plan: PhasePlanModel
  className?: string
}

// ---- Slices and stages ----

/** A step or stage item in a slice's table; children nest to any depth. */
export interface SliceItemNode {
  key: string
  title: string
  status: StatusKey
  /** Inline markdown. */
  result?: string | null
  links: LinkItem[]
  children: SliceItemNode[]
}

export interface SliceItemsTableProps {
  items: SliceItemNode[]
  /** The table's accessible name. */
  label: string
  /** With it, each title opens the step's page. */
  epicKey?: string
  className?: string
}

/** One slice (stage) row. */
export interface SliceRowItem {
  key: string
  title: string
  status: StatusKey
  /** Inline markdown. */
  scope: string
  /** The closing date, `YYYY-MM-DD`. */
  closedOn?: string | null
  items: SliceItemNode[]
}

export interface SliceRowProps {
  slice: SliceRowItem
  showClosed: boolean
  epicKey?: string
  /** Shown after the items table when the row expands. */
  extra?: ReactNode
  /** Shown after the name. */
  note?: ReactNode
  className?: string
}

/** A follow-up note. */
export interface FollowUpItem {
  id: string
  /** The step it came from; none means the epic itself. */
  itemKey?: string | null
  /** Inline markdown. */
  text: string
  status: 'open' | 'carried' | 'done'
  /** `epic` or `epic/slice` where a carried note went. */
  carriedTo?: string | null
}

/** The stages of an epic by group. */
export interface StageGroupsModel {
  blocked: SliceRowItem[]
  active: SliceRowItem[]
  idle: SliceRowItem[]
  followUp: SliceRowItem[]
  completed: SliceRowItem[]
}

export interface StagesCardProps {
  groups: StageGroupsModel
  followUps: FollowUpItem[]
  epicKey: string
  className?: string
}

export interface StageCommandItem {
  label: string
  command: string
}

export interface StageCommandsProps {
  commands: StageCommandItem[]
  className?: string
}

/** A wave of the execution plan. */
export interface StageWaveItem {
  wave: number
  mode: string
  status: StatusKey
  /** Keys of its steps. */
  steps: string[]
}

/** A step as the plan reads it. */
export interface StagePlanStepItem {
  key: string
  stepId: string
  /** The step's page. */
  href: string
  title: string
  status: StatusKey
  /** Open, every prerequisite closed: what a stage shell starts next. */
  ready: boolean
  dependsOn: string[]
}

export interface StagePlanProps {
  plan: StageWaveItem[]
  steps: StagePlanStepItem[]
  className?: string
}

/** The stage's progress figures (minutes raw: the panel compares them). */
export interface StageProgressModel {
  /** 0 to 100. */
  percent: number
  steps: { total: number; closed: number; byStatus: Partial<Record<StatusKey, number>> }
  estimate: {
    totalMinutes: number | null
    remainingMinutes: number | null
    doneMinutes: number
    source: 'stage' | 'steps'
    unestimatedSteps: number
  }
  /** Null before the stage starts. */
  elapsedMinutes: number | null
  criteria: TallyModel
  changes: TallyModel
  tests: { passing: number; failing: number; total: number }
}

export interface StageProgressPanelProps {
  progress: StageProgressModel
  className?: string
}

/** A job of a run: the stage job or a step job. */
export interface RunJobItem {
  state: string
  attempts: number
  /** ISO time. */
  heartbeatAt?: string | null
  error?: string | null
}

export interface StageJobItem extends RunJobItem {
  exitCode: number | null
  lastLog: string[]
}

export interface StepJobItem extends RunJobItem {
  key: string
  stepId: string
  /** The step's page. */
  href: string
}

/** One orchestrator run of the stage. */
export interface StageRunItem {
  runId: string
  runState: string
  /** ISO time. */
  createdAt: string
  job?: StageJobItem | null
  steps: StepJobItem[]
}

export interface StageRunsPanelProps {
  /** Latest first. */
  runs: StageRunItem[]
  /** ISO time of "now" for the heartbeat ages. */
  now?: string
  className?: string
}

/** The latest CI run of a step, as its table cell reads it. */
export interface StageStepCiItem {
  /** Display-ready: "run 4127: tests" or "run 4127 failed at lint". */
  text: string
  failed: boolean
  /** The run's page in the portal, when it has one (opens in a new tab). */
  href?: string | null
  /** The run's state, carried as `data-run-state`. */
  state: string
}

/** One row of the stage's steps table. */
export interface StageStepRow {
  key: string
  stepId: string
  /** The step's page. */
  href: string
  title: string
  status: StatusKey
  /** Nesting under a parent step. */
  depth: number
  leaf: boolean
  wave: number | string
  ready: boolean
  /** Display-ready; null shows a dash. */
  estimateLabel: string | null
  /** ISO time; null before it starts. */
  startedAt: string | null
  /** ISO time. */
  lastActivityAt: string
  criteria: TallyModel
  tests: { passing: number; failing: number; total: number }
  prs: number
  /** Its latest CI run; null shows a dash. */
  ci: StageStepCiItem | null
}

export interface StageStepsTableProps {
  steps: StageStepRow[]
  /** ISO time of "now" for "ago". */
  now?: string
  className?: string
}

// ---- Step ----

/** One code change of a step; `step` names the owner on the stage page (none: the stage). */
export interface StepChangeRow {
  file: string
  symbol?: string | null
  status: StatusKey
  /** Inline markdown. */
  description: string
  step?: StepLinkRef | null
}

export interface StepChangesTableProps {
  changes: StepChangeRow[]
  showStep?: boolean
  className?: string
}

/** One link row of the links panel; `step` names the owner on the stage page. */
export interface StepLinkRow extends LinkItem {
  step?: StepLinkRef | null
  /** The ci-ok run of this PR's head commit, when the tracker has one. */
  ciRun?: { number: number; href: string } | null
}

export interface StepLinksPanelProps {
  links: StepLinkRow[]
  className?: string
}

export interface StepTestRow {
  name: string
  status: 'planned' | 'passing' | 'failing' | 'skipped'
  /** Inline markdown. */
  description: string
  step?: StepLinkRef | null
}

export interface StepTestsTableProps {
  tests: StepTestRow[]
  showStep?: boolean
  className?: string
}

/** A place on the status pipeline. */
export interface PipelineStageItem {
  status: StatusKey
  /** ISO time the step last entered it; null if never. */
  at: string | null
  state: 'done' | 'current' | 'upcoming'
}

export interface StepProgressModel {
  criteria: TallyModel
  changes: TallyModel
  tests: TallyModel
  failingTests: number
  /** 0 to 100; null with nothing to count. */
  percent: number | null
  stages: PipelineStageItem[]
  /** Minutes worked; null before it starts. */
  elapsedMinutes: number | null
  estimate: { minutes: number; source: 'step' | 'default' }
  overEstimate: boolean
}

export interface StepProgressPanelProps {
  progress: StepProgressModel
  status: StatusKey
  /** What the default estimate is based on, for the note. */
  estimateBasis: string
  className?: string
}

/** One event of the timeline. */
export interface TimelineEntryItem {
  id: string
  /** `blocker`, `decision`, `commit`, `status` and so on; picks the tone. */
  kind: string
  /** ISO time. */
  at: string
  actor?: string | null
  source: 'stage' | 'step' | 'tracker' | 'run'
  /** Inline markdown. */
  message: string
  /** The step it is about (stage page). */
  step?: string | null
}

export interface StepTimelineProps {
  /** Oldest first; the panel shows newest first. */
  entries: TimelineEntryItem[]
  title?: string
  empty?: ReactNode
  /** With it, entries link to their step. */
  epicKey?: string
  className?: string
}
