import type {
  JobStateKey,
  MergeStateKey,
  ProposalCategoryKey,
  ProposalPriorityKey,
  RunGroupKey,
  RunStateKey,
  StatusKey,
  ToneKey,
} from './types'

/** Each status's pill label and tone (design-system-tracker-1 D4: pure product knowledge, no API type). */
export const STATUS_PILL: Record<StatusKey, { label: string; tone: ToneKey }> = {
  done: { label: 'Done', tone: 'done' },
  in_progress: { label: 'In progress', tone: 'wip' },
  in_review: { label: 'In review', tone: 'review' },
  planned: { label: 'Planned', tone: 'plan' },
  left_out: { label: 'Left out', tone: 'out' },
  blocked: { label: 'Blocked', tone: 'blocked' },
}

/** A recommendation priority's label and tone. */
export const PRIORITY_PILL: Record<ProposalPriorityKey, { label: string; tone: ToneKey }> = {
  high: { label: 'High', tone: 'out' },
  medium: { label: 'Medium', tone: 'wip' },
  low: { label: 'Low', tone: 'plan' },
}

/** A recommendation category's heading. */
export const CATEGORY_LABEL: Record<ProposalCategoryKey, string> = {
  operations: 'Operational excellence',
  testing: 'Testing',
  documentation: 'Documentation',
}

/** Score tone for a 0-100 score: green from 80, amber from 50, red below. */
export const scoreTone = (score: number): 'done' | 'wip' | 'out' =>
  score >= 80 ? 'done' : score >= 50 ? 'wip' : 'out'

/** A run state's label and pill tone. */
export const RUN_STATE_LABEL: Record<RunStateKey, { label: string; tone: ToneKey }> = {
  running: { label: 'Running', tone: 'wip' },
  finished: { label: 'Finished', tone: 'done' },
  failed: { label: 'Failed', tone: 'blocked' },
}

/** A job state's label and pill tone. */
export const JOB_STATE_LABEL: Record<JobStateKey, { label: string; tone: ToneKey }> = {
  pending: { label: 'Pending', tone: 'plan' },
  running: { label: 'Running', tone: 'wip' },
  finished: { label: 'Finished', tone: 'done' },
  failed: { label: 'Failed', tone: 'blocked' },
}

/** The run groups of the Shell tab, in the order they are listed. */
export const RUN_GROUPS: RunGroupKey[] = ['blocked', 'running', 'idle', 'complete']

/** A run group's heading. */
export const RUN_GROUP_LABEL: Record<RunGroupKey, string> = {
  blocked: 'Blocked',
  running: 'Running',
  idle: 'Idle',
  complete: 'Complete',
}

/** A merge queue state in words: never colour alone. */
export const MERGE_STATE_LABEL: Record<MergeStateKey, string> = {
  merging: 'Merging',
  next: 'Next',
  ready: 'Ready',
  waiting_checks: 'Waiting for checks',
  failed: 'Failed',
  blocked: 'Blocked',
  merged: 'Merged',
  closed: 'Closed',
}

/** The pill tone of a PR's merge state (the edges section on the step page). */
export const MERGE_STATE_TONE: Record<MergeStateKey | 'unknown', ToneKey> = {
  merged: 'done',
  merging: 'wip',
  next: 'wip',
  ready: 'review',
  waiting_checks: 'review',
  blocked: 'blocked',
  failed: 'blocked',
  closed: 'out',
  unknown: 'plan',
}

/** What the merge queue says at the top for a mode that does not merge by the graph. */
export function mergeModeNotice(mode: 'on' | 'observe' | 'off'): string | null {
  if (mode === 'observe')
    return 'mergeGraph is on observe: the queue below is reported but nothing is merged by it. The runner still merges as before.'
  if (mode === 'off')
    return 'mergeGraph is off: the runner does not build this queue, so what is shown may be missing or old.'
  return null
}

/** A test case's result label and tone. */
export const TEST_STATUS_LABEL: Record<
  'passing' | 'failing' | 'planned' | 'skipped',
  { label: string; tone: ToneKey }
> = {
  passing: { label: 'Passing', tone: 'done' },
  failing: { label: 'Failing', tone: 'blocked' },
  planned: { label: 'Planned', tone: 'plan' },
  skipped: { label: 'Skipped', tone: 'out' },
}
