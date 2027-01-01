import type { ToneKey } from '../../types/common'
import type { SessionStateKey } from '../../types/groupC'

/** Each session state's pill label and tone. */
export const SESSION_STATE_PILL: Record<SessionStateKey, { label: string; tone: ToneKey }> = {
  queued: { label: 'Queued', tone: 'plan' },
  starting: { label: 'Starting', tone: 'wip' },
  running: { label: 'Running', tone: 'wip' },
  idle: { label: 'Idle', tone: 'review' },
  waiting_input: { label: 'Waiting on input', tone: 'blocked' },
  attached: { label: 'Attached', tone: 'review' },
  paused: { label: 'Paused', tone: 'out' },
  done: { label: 'Done', tone: 'done' },
  failed: { label: 'Failed', tone: 'blocked' },
  stopped: { label: 'Stopped', tone: 'out' },
}
