// View models shared by several tracker panels (design-system-tracker-1 3.1, D3).
// Plain and serialisable: no API type, no generated type, no import from an app.

/** The six statuses a step, stage or epic can have. */
export type StatusKey = 'planned' | 'in_progress' | 'in_review' | 'done' | 'left_out' | 'blocked'

/** A status colour family of the report theme (`theme.report.status`). */
export type ToneKey = 'done' | 'wip' | 'review' | 'plan' | 'out' | 'blocked'

/** A step named in a list or a cell: its key, title and status. */
export interface StepRefItem {
  key: string
  title: string
  status: StatusKey
}

/** A stage named in a list or a cell. */
export interface StageRefItem {
  key: string
  title: string
  status: StatusKey
}

/** A done-of-total count. */
export interface TallyModel {
  done: number
  total: number
}
