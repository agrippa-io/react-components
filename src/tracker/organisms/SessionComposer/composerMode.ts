import type { SessionStateKey } from '../../types/groupC'
import { commandRefusal } from '../../molecules/SessionActions'

/** What the composer offers for a session in a state. */
export interface ComposerMode {
  /** Why nothing can be sent, or null. */
  disabled: string | null
  /** A turn is running: Send queues for when it ends, and Interrupt and send is offered. */
  busy: boolean
  /** Where a sent message goes, shown under the box. */
  hint: string
}

export function composerMode(state: SessionStateKey): ComposerMode {
  const disabled = commandRefusal('message', state)
  const busy = state === 'running' || state === 'waiting_input'
  const hint = disabled
    ? 'The session has ended: restart it to carry on.'
    : state === 'paused'
      ? 'The session is paused: a message is held until it resumes.'
      : state === 'attached'
        ? 'The session is attached in a terminal: a message goes in when it detaches.'
        : state === 'queued' || state === 'starting'
          ? 'The session is starting: a message goes in as its next turn.'
          : busy
            ? 'A turn is running: Queue sends the message when it ends; Interrupt and send stops the turn first.'
            : 'The session is idle: a message starts its next turn.'
  return { disabled, busy, hint }
}
