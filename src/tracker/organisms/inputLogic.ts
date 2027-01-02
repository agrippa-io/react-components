import type {
  InputAnswerModel,
  InputAnswerValue,
  InputKindGroupKey,
  InputRequestItem,
  InputRequestKindKey,
  InputRequestStateKey,
  UserInputKindKey,
} from '../types'

// The pure parts of the input organisms (moved from the app's analysis/inputAnswer, inputRequests, inputHistory).

/** The id of the requests panel on a page, so a header badge can jump to it. */
export const INPUT_REQUESTS_ANCHOR = 'input-requests'

/** The anchor of one request's card: a history entry links to it. */
export const inputRequestAnchor = (requestId: string) => `input-request-${requestId}`

/** What the card's controls hold before they are sent, per kind. */
export type InputDraft = {
  selected: string[]
  text: string
  fields: Record<string, string>
  note: string
}

const asString = (v: unknown): string =>
  typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' ? String(v) : ''
const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** The draft a request opens with: its `defaultValue` where it fits the kind, else empty. */
export function initialDraft(
  request: Pick<InputRequestItem, 'kind' | 'options' | 'defaultValue'>,
): InputDraft {
  const values = request.options.map((o) => o.value)
  const d = request.defaultValue
  return {
    selected:
      request.kind === 'multi_choice' && Array.isArray(d)
        ? values.filter((v) => d.includes(v))
        : [],
    text: request.kind === 'text' ? asString(d) : '',
    fields: Object.fromEntries(
      values.map((v) => [v, request.kind === 'form' && isRecord(d) ? asString(d[v]) : '']),
    ),
    note: '',
  }
}

/** Kinds answered with a Send button (the others answer on their button click). */
export const SENDS_DRAFT: readonly InputRequestKindKey[] = ['multi_choice', 'text', 'form']

/** The answer the draft makes for a kind sent with Send, or null when it can't be sent yet. */
export function draftAnswer(kind: InputRequestKindKey, draft: InputDraft): InputAnswerValue | null {
  switch (kind) {
    case 'multi_choice':
      return draft.selected
    case 'text':
      return draft.text.trim() ? draft.text : null
    case 'form':
      return Object.fromEntries(Object.entries(draft.fields).filter(([, v]) => v.trim()))
    default:
      return null
  }
}

/** The answer as sent: the note when one is typed, `alwaysAllow: true` for an approval's "Always allow". */
export function answerBody(
  answer: InputAnswerValue,
  note: string,
  alwaysAllow = false,
): InputAnswerModel {
  const trimmed = note.trim()
  return { answer, ...(trimmed && { note: trimmed }), ...(alwaysAllow && { alwaysAllow: true }) }
}

/** `selected` with `value` ticked or unticked, kept in option order. */
export function toggle(selected: string[], value: string, order: string[]): string[] {
  const next = selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]
  return order.filter((v) => next.includes(v))
}

/** Time left as "1h 05m", "4m 09s" or "12s"; "expired" at or below zero. */
export function formatCountdown(ms: number): string {
  if (ms <= 0) return 'expired'
  const s = Math.ceil(ms / 1000)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const pad = (n: number) => String(n).padStart(2, '0')
  if (h) return `${h}h ${pad(m)}m`
  if (m) return `${m}m ${pad(s % 60)}s`
  return `${s}s`
}

export const INPUT_STATE: Record<InputRequestStateKey, { label: string; tone: string }> = {
  open: { label: 'Open', tone: 'review' },
  answered: { label: 'Answered', tone: 'done' },
  auto_answered: { label: 'Auto-answered', tone: 'done' },
  cancelled: { label: 'Cancelled', tone: 'out' },
  expired: { label: 'Expired', tone: 'blocked' },
}

export const INPUT_KIND: Record<InputRequestKindKey, string> = {
  confirm: 'Confirm',
  choice: 'Choice',
  multi_choice: 'Multiple choice',
  text: 'Text',
  approval: 'Approval',
  form: 'Form',
}

/** One scope's requests: the page's own, a stage's or a step's. */
export interface InputRequestGroup {
  key: string
  sliceKey: string | null
  itemKey: string | null
  stageHref: string | null
  stepHref: string | null
  requests: InputRequestItem[]
}

const natural = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true })

/** Requests grouped by scope: the epic's own first, then stages by slice, then steps by item. Each group keeps the order given. */
export function groupByScope(requests: InputRequestItem[]): InputRequestGroup[] {
  const groups = new Map<string, InputRequestGroup>()
  for (const r of requests) {
    const { sliceKey, itemKey, stageHref, stepHref } = r.scope
    const key = `${sliceKey ?? ''}\u0000${itemKey ?? ''}`
    const group = groups.get(key) ?? { key, sliceKey, itemKey, stageHref, stepHref, requests: [] }
    group.requests.push(r)
    groups.set(key, group)
  }
  return [...groups.values()].sort(
    (a, b) =>
      Number(a.sliceKey !== null) - Number(b.sliceKey !== null) ||
      Number(a.itemKey !== null) - Number(b.itemKey !== null) ||
      natural(String(a.sliceKey), String(b.sliceKey)) ||
      natural(String(a.itemKey), String(b.itemKey)),
  )
}

/** "3 open input requests, 1 blocking", for a badge's accessible name. */
export function describeOpenCount(open: number, blocking = 0): string {
  const what = `${open} open input request${open === 1 ? '' : 's'}`
  return blocking ? `${what}, ${blocking} blocking` : what
}

/** One epic's requests in the inbox. */
export interface InboxEpic {
  epicKey: string
  epicHref: string
  requests: InputRequestItem[]
  blocking: number
}

/** Requests grouped by epic, in the order the epics first appear (the container orders them, most pressing first). */
export function groupByEpic(requests: InputRequestItem[]): InboxEpic[] {
  const epics = new Map<string, InboxEpic>()
  for (const r of requests) {
    const epic = epics.get(r.scope.epicKey) ?? {
      epicKey: r.scope.epicKey,
      epicHref: r.scope.epicHref,
      requests: [],
      blocking: 0,
    }
    epic.requests.push(r)
    if (r.blocking && r.state === 'open') epic.blocking++
    epics.set(r.scope.epicKey, epic)
  }
  return [...epics.values()]
}

export const INPUT_KIND_GROUPS: { id: InputKindGroupKey; label: string }[] = [
  { id: 'answers', label: 'Answers' },
  { id: 'messages', label: 'Messages' },
  { id: 'commands', label: 'Commands' },
  { id: 'terminal', label: 'Terminal' },
]

export const INPUT_HISTORY_KIND: Record<UserInputKindKey, { label: string; tone: string }> = {
  answer: { label: 'Answer', tone: 'done' },
  message: { label: 'Message', tone: 'review' },
  interrupt: { label: 'Interrupt', tone: 'blocked' },
  command: { label: 'Command', tone: 'wip' },
  setting_change: { label: 'Setting change', tone: 'wip' },
  terminal_attach: { label: 'Terminal attached', tone: 'plan' },
  terminal_detach: { label: 'Terminal detached', tone: 'plan' },
}

export const shortSession = (id: string) => id.slice(0, 8)

/** "n user actions ready", or null when none is. */
export const describeReadyCount = (ready: number): string | null =>
  ready <= 0 ? null : `${ready} user action${ready === 1 ? '' : 's'} ready`

/** "3 user actions ready across 2 epics" (or "in 1 epic"). */
export function describeWaitingOnYou(ready: number, epics: number): string {
  if (!ready) return 'No user action is ready'
  return `${describeReadyCount(ready)} ${epics === 1 ? 'in 1 epic' : `across ${epics} epics`}`
}
