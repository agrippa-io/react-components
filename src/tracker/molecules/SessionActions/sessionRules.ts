import type { SessionActionKind, SessionStateKey } from '../../types/groupC'

// What a session's controls can send. `commandRefusal` mirrors the tracker service's policy, so a
// button the service would refuse with a 409 is disabled with the same reason.

const ENDED: readonly SessionStateKey[] = ['done', 'failed', 'stopped']
/** Commands that need a session process: the service refuses them while the session is still `queued`. */
const NEEDS_PROCESS: readonly SessionActionKind[] = ['interrupt', 'pause', 'resume']

/**
 * Why a session in `state` can't take a `kind` command, or null when it can: `restart` only
 * re-queues a failed or stopped session; every other command needs a session that hasn't ended;
 * interrupt, pause and resume also need one that has started.
 */
export function commandRefusal(
  kind: SessionActionKind | 'message',
  state: SessionStateKey,
): string | null {
  if (kind === 'restart') {
    return state === 'failed' || state === 'stopped'
      ? null
      : `Only a failed or stopped session can be restarted; this one is ${state}`
  }
  if (ENDED.includes(state)) return `The session has ended (${state})`
  if (state === 'queued' && kind !== 'message' && NEEDS_PROCESS.includes(kind)) {
    return `The session hasn't started yet`
  }
  return null
}

/** A control on the session page. */
export interface SessionActionItem {
  kind: SessionActionKind
  label: string
  /** Why it is disabled, or null when it can be sent. */
  disabled: string | null
  /** Stop and restart ask first (with an optional reason). */
  confirm: boolean
}

const LABELS: Record<SessionActionKind, string> = {
  interrupt: 'Interrupt',
  pause: 'Pause',
  resume: 'Resume',
  stop: 'Stop',
  restart: 'Restart',
}

/**
 * The controls a session in `state` shows. Interrupt is only offered while a turn runs, Pause
 * while it isn't paused, Resume while it is; Restart only for a failed or stopped session (a
 * done one shows nothing).
 */
export function sessionActions(state: SessionStateKey): SessionActionItem[] {
  if (ENDED.includes(state)) {
    return state === 'done'
      ? []
      : [
          {
            kind: 'restart',
            label: LABELS.restart,
            disabled: commandRefusal('restart', state),
            confirm: true,
          },
        ]
  }
  const action = (kind: SessionActionKind, disabled: string | null = null): SessionActionItem => ({
    kind,
    label: LABELS[kind],
    disabled: commandRefusal(kind, state) ?? disabled,
    confirm: kind === 'stop',
  })
  return [
    action(
      'interrupt',
      state === 'running' || state === 'waiting_input' ? null : 'No turn is running',
    ),
    state === 'paused' ? action('resume') : action('pause'),
    action('stop'),
  ]
}
