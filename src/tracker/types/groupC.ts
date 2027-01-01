// View models and props of the session, input, settings, credentials and navigation panels
// (design-system-tracker-1 3.1, group C, D3). Named for what a panel shows. Plain and
// serialisable apart from callbacks and ReactNode slots: no API type, no import from an app.
// Links are `href` strings the app builds from its router; timestamps stay ISO where the
// panel computes with them (count-down, "active 5m ago"), and are display-ready text where
// the panel only shows them.
import type { ReactNode } from 'react'
import type { StatusKey, TallyModel, ToneKey } from './common'

// ---------------------------------------------------------------- shared vocabulary

/** Where a Claude session is in its life. */
export type SessionStateKey =
  | 'queued'
  | 'starting'
  | 'running'
  | 'idle'
  | 'waiting_input'
  | 'attached'
  | 'paused'
  | 'done'
  | 'failed'
  | 'stopped'

/** Whether the page's live feed is connected. */
export type SessionLiveStateKey = 'connecting' | 'live' | 'offline'

/** A control on a session: interrupt, pause, resume, stop or restart. */
export type SessionActionKind = 'interrupt' | 'pause' | 'resume' | 'stop' | 'restart'

/** The level of the work a session or request belongs to. */
export type ScopeLevelKey = 'epic' | 'stage' | 'step'

/** A link to a page of the app, as the app builds it. */
export interface LinkModel {
  label: string
  href: string
}

/** A JSON value: what a setting holds or a form answers with. */
export type TrackerJsonValue =
  | string
  | number
  | boolean
  | null
  | TrackerJsonValue[]
  | { [key: string]: TrackerJsonValue }

// ---------------------------------------------------------------- credentials

/** A provider a credential can be stored for. */
export interface CredentialProviderItem {
  key: string
  name: string
  /** The environment variable a session receives it as. */
  env: string
  description: string
}

/** A stored credential, without its value. */
export interface CredentialItem {
  /** The provider's key. */
  provider: string
  label: string | null
  /** "connected · last 4 1a2b", display-ready. */
  connectionText: string
  /** The credential was replaced at least once (shows "replaced", else "added"). */
  replaced: boolean
  /** ISO time it was added, or replaced when it was. */
  changedAt: string
  /** ISO time a session last used it; null when none did. */
  lastUsedAt: string | null
}

/** What a credential dialog sends: the value, and a label only when it changed. */
export interface CredentialPutModel {
  value: string
  label?: string | null
}

export interface CredentialsPanelProps {
  title: string
  /** What this owner's credentials are for, under the title. */
  description: ReactNode
  /** Whose they are, as a person says it ("your", "the host default"). */
  ownerText: string
  providers: CredentialProviderItem[]
  credentials: CredentialItem[]
  /** Store or replace one; a rejection's message is shown in the dialog. */
  onSave: (provider: string, body: CredentialPutModel) => Promise<unknown>
  /** Remove one; a rejection's message is shown above the table. */
  onRemove: (provider: string) => Promise<unknown>
  className?: string
}

export interface CredentialDialogProps {
  provider: CredentialProviderItem
  ownerText: string
  /** The credential being replaced (only its label is read); null when connecting. */
  current?: Pick<CredentialItem, 'label'> | null
  pending?: boolean
  error?: string | null
  onSave: (body: CredentialPutModel) => void
  onCancel: () => void
  className?: string
}

/** One provider of the resolved view: which credential a session would get. */
export interface ResolvedCredentialRow {
  provider: string
  name: string
  env: string
  /** The scope's sessions ask for this provider. */
  requested: boolean
  /** Whose credential wins, as text ("your own", "the org's", "none"). */
  sourceText: string
  /** The winning credential's connection text; null when nobody connected one. */
  connectionText: string | null
}

export interface SessionCredentialsPanelProps {
  epics: string[]
  /** The chosen epic key; null when the person has none. */
  epic: string | null
  onEpicChange: (epic: string) => void
  rows?: ResolvedCredentialRow[]
  loading?: boolean
  error?: string | null
  className?: string
}

// ---------------------------------------------------------------- guide

export type GuideStateKey = 'pending' | 'generating' | 'ready' | 'stale' | 'failed'
export type GuideSectionKindKey = 'action' | 'command' | 'check' | 'decision' | 'handBack'
export type GuideSectionStateKey = 'todo' | 'done' | 'skipped' | 'failed'

/** One option of a decision section. */
export interface GuideOptionItem {
  value: string
  label: string
  description?: string
  recommended?: boolean
}

/** Who ticked a section: a person, or a walkthrough session. */
export type GuideAuthorModel = { kind: 'person'; label: string } | { kind: 'session'; href: string }

/** A section's latest progress. */
export interface GuideProgressItem {
  state: GuideSectionStateKey
  by: GuideAuthorModel
  note: string | null
}

/** One section of a guide. Only the fields its `kind` reads are set. */
export interface GuideSectionItem {
  id: string
  title: string
  kind: GuideSectionKindKey
  /** Markdown. */
  body?: string
  optional?: boolean
  /** `action`: the clicks to make. */
  uiPath?: string[]
  /** `action`: a page to open. */
  url?: string
  /** `command`: the shell command. */
  shell?: string
  /** `command`: the person runs it themselves (else a walkthrough session may). */
  runByUser?: boolean
  readOnly?: boolean
  secretInput?: boolean
  /** `command` and `check`: what the person should see. */
  expect?: string
  /** `check`: the probe as a command line, display-ready. */
  probeText?: string
  /** `check`: the status an http probe expects. */
  expectStatus?: number
  /** `decision`: the question (inline markdown) and its options. */
  question?: string
  options?: GuideOptionItem[]
  /** `decision`: the hand-back field it fills. */
  field?: string
  /** `handBack`: the fields it shows; all of them when unset. */
  fields?: string[]
  /** The section's latest progress; unset while it has none. */
  progress?: GuideProgressItem
}

/** A field the person hands back to finish the step. */
export interface HandBackFieldItem {
  name: string
  label: string
  kind: 'name' | 'id' | 'url' | 'fingerprint' | 'choice' | 'text'
  description?: string
  required: boolean
  options?: { value: string; label: string }[]
}

/** The guide the runner walks through. */
export interface GuideModel {
  state: GuideStateKey
  version: number
  /** Where it came from ("Runbook x.md · Checked 2026-01-10 · 3f2a1bc"), display-ready; null when unknown. */
  sourceText: string | null
  failureReason: string | null
  /** Markdown. */
  summary: string
  prerequisites: string[]
  progress: TallyModel
  sections: GuideSectionItem[]
  handBack: HandBackFieldItem[]
}

/** What `onProgress` reports: a section ticked, skipped or put back. */
export interface GuideProgressChange {
  sectionId: string
  state: 'todo' | 'done' | 'skipped'
}

export interface GuideRunnerProps {
  guide: GuideModel
  stepStatus: StatusKey
  stepResult?: string | null
  onProgress: (change: GuideProgressChange) => void
  progressError?: string | null
  onHandBack: (values: Record<string, string>) => void
  handBack: { pending: boolean; error: string | null }
  deniedReason?: string | null
  /** Extra content shown inside a section, by section id. */
  inline?: Record<string, ReactNode>
  className?: string
}

// ---------------------------------------------------------------- input requests

export type InputRequestKindKey =
  | 'confirm'
  | 'choice'
  | 'multi_choice'
  | 'text'
  | 'approval'
  | 'form'
export type InputRequestStateKey = 'open' | 'answered' | 'auto_answered' | 'cancelled' | 'expired'

/** An answer as sent: yes or no, one value, several, or one per form field. */
export type InputAnswerValue = boolean | string | string[] | { [field: string]: string }

/** What the person sends back. */
export interface InputAnswerModel {
  answer: InputAnswerValue
  note?: string
  /** Approval only: allow this from now on. */
  alwaysAllow?: boolean
}

/** One option of a choice, multi-choice or form request (a form's options are its fields). */
export interface InputOptionItem {
  value: string
  label: string
  description?: string
  recommended?: boolean
}

/** Where a request belongs. */
export interface InputRequestScopeItem {
  epicKey: string
  epicHref: string
  sliceKey: string | null
  stageHref: string | null
  itemKey: string | null
  stepHref: string | null
}

/** A question a session asks a person. */
export interface InputRequestItem {
  id: string
  kind: InputRequestKindKey
  state: InputRequestStateKey
  /** Inline markdown. */
  title: string
  /** Markdown. */
  context: string
  blocking: boolean
  urgency: 'low' | 'normal' | 'high'
  /** The blocker category label when only a person may settle it ("Spending"); null otherwise. */
  requiresPersonLabel: string | null
  /** ISO time it expires; null when it never does. The card counts down to it. */
  expiresAt: string | null
  scope: InputRequestScopeItem
  /** The asking session; null when none. */
  sessionId: string | null
  sessionHref: string | null
  allowFreeText: boolean
  options: InputOptionItem[]
  /** What the control starts on. */
  defaultValue: InputAnswerValue | null
  /** The recommended answer as text; null when none. */
  recommendation: string | null
  /** What was answered, as text (closed requests). */
  answerText: string | null
  answerNote: string | null
  /** ISO time it was answered. */
  answeredAt: string | null
  answeredBy: string | null
}

export interface InputRequestCardProps {
  request: InputRequestItem
  onAnswer: (body: InputAnswerModel) => void
  pending?: boolean
  error?: string | null
  /** Replaces the default link to the asking session. */
  sessionLink?: ReactNode
  deniedReason?: string | null
  /** The clock for the count-down, ms since the epoch; the current time when unset. */
  now?: number
  className?: string
}

export type InputRequestsLevel = 'epic' | 'stage' | 'step'

export interface InputRequestsPanelProps {
  requests: InputRequestItem[]
  level: InputRequestsLevel
  onAnswer: (id: string, body: InputAnswerModel) => void
  /** The request being answered now. */
  pendingId?: string | null
  /** A failed answer's message, by request id. */
  errors?: Record<string, string>
  /** Why this request may not be answered by the viewer; null when it may. */
  deniedFor?: (request: InputRequestItem) => string | null
  loading?: boolean
  error?: string
  title?: string
  /** The request id named in the page's hash: its closed group opens. */
  highlightId?: string | null
  /** The clock for the count-downs, ms since the epoch. */
  now?: number
  className?: string
}

export interface InputInboxProps {
  requests: InputRequestItem[]
  onAnswer: (id: string, body: InputAnswerModel) => void
  pendingId?: string | null
  errors?: Record<string, string>
  deniedFor?: (request: InputRequestItem) => string | null
  loading?: boolean
  error?: string
  now?: number
  className?: string
}

// ---------------------------------------------------------------- input history

export type InputKindGroupKey = 'answers' | 'messages' | 'commands' | 'terminal'
export type UserInputKindKey =
  | 'answer'
  | 'message'
  | 'interrupt'
  | 'command'
  | 'setting_change'
  | 'terminal_attach'
  | 'terminal_detach'

/** One entry of the history: something a person answered, sent or did. */
export interface InputHistoryItem {
  id: string
  kind: UserInputKindKey
  /** ISO time. */
  createdAt: string
  actor: string
  /** The structured value as one line ("Yes", "a, b"); null when none. */
  valueText: string | null
  text: string | null
  /** The epic, stage or step it belongs to; null when none. */
  scope: LinkModel | null
  /** The link to its request in that scope's page; null when it answers none. */
  requestHref: string | null
  sessionId: string | null
  sessionHref: string | null
}

export interface InputHistoryListProps {
  inputs: InputHistoryItem[]
  /** The href of the scope the page shows: a scope link to it is left out. */
  hereHref?: string | null
  kinds: InputKindGroupKey[]
  onKindsChange: (next: InputKindGroupKey[]) => void
  session?: string
  /** The session ids the filter offers. */
  sessions: string[]
  onSessionChange: (next: string | undefined) => void
  onNewer?: () => void
  onOlder?: () => void
  loading?: boolean
  error?: string
  className?: string
}

// ---------------------------------------------------------------- sessions

/** A session's place in the work and what it has cost, for the session tree. */
export interface SessionSummaryItem {
  id: string
  state: SessionStateKey
  stateReason: string | null
  /** The short model name ("sonnet"); "default" when not known. */
  modelText: string
  /** The full model id, for the tooltip; null when not known. */
  model: string | null
  /** "$1.23", display-ready. */
  costText: string
  turns: number
  /** ISO time of the last activity (else of the last update). */
  lastActivityAt: string
  transcriptHref: string
}

/** One scope of the session tree: the epic, a stage or a step. */
export interface SessionNodeItem {
  key: string
  level: ScopeLevelKey
  /** "Epic", "Stage 02", "Step 2.1". */
  name: string
  /** Link to the scope; null when it is the page the panel is on. */
  href: string | null
  /** Tells a screen reader which scope the panel is on. */
  context?: string
  /** The scope's current session; null when it has none. */
  current: SessionSummaryItem | null
  /** The states of the sessions before the current one. */
  earlier: SessionStateKey[]
  children: SessionNodeItem[]
}

export interface SessionsPanelProps {
  /** The tree; null when no session has worked here. */
  tree: SessionNodeItem | null
  /** "3 running · 1 idle", display-ready. */
  headline?: string
  /** The clock for "active 5m ago", ms since the epoch. */
  now?: number
  loading?: boolean
  error?: string
  className?: string
}

/** A child session named in the header. */
export interface SessionChildItem {
  id: string
  title: string
  state: SessionStateKey
  href: string
}

/** What the header of a session page shows. */
export interface SessionHeaderModel {
  id: string
  title: string
  epicKey: string
  /** The scope the session works on ("Step 2.1") and its link. */
  scope: LinkModel
  state: SessionStateKey
  stateReason: string | null
  /** ISO time it last changed, for the live indicator. */
  updatedAt: string
  model: string | null
  costText: string
  turns: number
  inputTokensText: string
  outputTokensText: string
  /** "12k"; null when nothing was read from the cache. */
  cachedTokensText: string | null
  /** ISO times; null when it has not happened. */
  startedAt: string | null
  lastActivityAt: string | null
  endedAt: string | null
  cwd: string | null
  claudeSessionId: string | null
  parent: { id: string; href: string } | null
  children: SessionChildItem[]
}

export interface SessionHeaderProps {
  session: SessionHeaderModel
  live: SessionLiveStateKey
  /** The live indicator, drawn by the host until it moves here (it is told `live` and `session.updatedAt`); a plain text label when omitted. */
  liveIndicator?: ReactNode
  className?: string
}

/** A line of a file change. */
export interface DiffLineItem {
  op: ' ' | '-' | '+'
  text: string
}

/** A tool call with its result folded in. */
export interface ToolCallModel {
  id: string
  /** The tool's name ("Bash", "Edit"). */
  name: string
  /** The name as shown ("Update"). */
  title: string
  /** What follows the name: its command, path or pattern. */
  arg: string
  /** One line about the outcome ("Added 3 lines"), display-ready. */
  summary: string
  /** The input as shown: the command of a Bash call, else JSON. */
  inputText: string
  /** Null until the result arrives. */
  result: { text: string; isError: boolean } | null
  /** What a file edit changed; null for other tools. */
  diff: DiffLineItem[] | null
  /** Messages from inside the call (a subagent's turns). */
  children: TranscriptEntryItem[]
}

/** One entry of a transcript. */
export type TranscriptEntryItem =
  | { kind: 'user'; sequence: number; at: string; text: string; interrupted: boolean }
  | { kind: 'assistant'; sequence: number; at: string; text: string; thinking: string[] }
  | { kind: 'tool'; sequence: number; at: string; call: ToolCallModel }
  | { kind: 'system'; sequence: number; at: string; label: string; detail: string }
  | { kind: 'notice'; sequence: number; at: string; text: string }
  | { kind: 'result'; sequence: number; at: string; ok: boolean; label: string; text: string }

export interface ToolCallItemProps {
  call: ToolCallModel
  /** The call's nested entries, shown when it is open. */
  children?: ReactNode
  className?: string
}

export interface SessionTranscriptProps {
  entries: TranscriptEntryItem[]
  /** Draws an assistant reply or a result as markdown; the library's `MarkdownView` when omitted. */
  renderMarkdown?: (text: string) => ReactNode
  className?: string
}

/** A message or delivery waiting for the runner. */
export interface WaitingMessageItem {
  key: string
  /** ISO time it was sent; the list is ordered by it. */
  at: string
  text: string
  /** "queued", "delivered", display-ready. */
  status: string
}

export interface SessionComposerProps {
  state: SessionStateKey
  waiting?: WaitingMessageItem[]
  pending?: boolean
  error?: string | null
  onDismissError?: () => void
  /** Send the text; `now` interrupts the running turn. Resolves once sent (the box clears). */
  onSend: (text: string, now: boolean) => Promise<unknown>
  onAction: (kind: SessionActionKind, reason?: string) => void
  deniedReason?: string | null
  className?: string
}

export interface SessionActionsProps {
  state: SessionStateKey
  pending?: boolean
  onAction: (kind: SessionActionKind, reason?: string) => void
  deniedReason?: string | null
  className?: string
}

/** A pause, resume or stop sent from the runs menu. */
export interface SessionControlModel {
  sessionId: string
  kind: 'pause' | 'resume' | 'stop'
  reason?: string
}

/** The live sessions by what they are doing. */
export interface LiveSessionCountsModel {
  running: number
  waitingInput: number
  idle: number
  queued: number
  paused: number
  total: number
}

/** One crumb of a session's place in the work. */
export interface LiveCrumbItem {
  level: ScopeLevelKey
  key: string
  /** Null until it is known. */
  title: string | null
  href: string
}

/** One live session of the runs menu. */
export interface LiveRowItem {
  sessionId: string
  epicKey: string
  role: 'epic' | 'stage' | 'step' | 'guide'
  state: SessionStateKey
  stateReason: string | null
  crumbs: LiveCrumbItem[]
  /** The deepest scope's description (multi-line); null when none. */
  description: string | null
  /** How far its scope has got; null until known. */
  progress: { percent: number; label: string } | null
  transcriptHref: string
}

export interface LiveSectionItem {
  bucket: 'blocked' | 'running' | 'idle' | 'queued'
  label: string
  rows: LiveRowItem[]
}

export interface LiveSessionsMenuProps {
  /** The element the popover opens from; null keeps it closed. */
  anchorEl: HTMLElement | null
  onClose: () => void
  /** Undefined while loading. */
  sections?: LiveSectionItem[]
  pendingId?: string | null
  onControl: (control: SessionControlModel) => void
  /** Why this epic's sessions may not be controlled by the viewer; null when they may. */
  deniedFor?: (epicKey: string) => string | null
  error?: string | null
  onDismissError?: () => void
  queue?: { running: number; waiting: number }
  /** A second tab ("Epic order"), when given. */
  epicOrder?: ReactNode
  /** Link to the ci-local queue page. */
  queueHref?: string
  className?: string
}

export interface SessionControlsProps {
  /** Undefined while loading. */
  counts?: LiveSessionCountsModel
  /** More sessions exist than were listed. */
  capped?: boolean
  /** Pause-all; undefined while loading. */
  paused?: boolean
  pending?: boolean
  error?: string | null
  onDismissError?: () => void
  onPausedChange: (paused: boolean) => void
  /**
   * The runs menu, drawn by the host (it is `LiveSessionsMenu` with its sections). When given,
   * the running chip opens it; it is told where to anchor and how to close.
   */
  renderMenu?: (menu: { anchorEl: HTMLElement | null; onClose: () => void }) => ReactNode
  /** Called when the runs menu closes, to clear a refusal shown there. */
  onMenuClose?: () => void
  /** Why the user may not change Pause all; null when they may. */
  pauseDeniedReason?: string | null
  className?: string
}

export type TerminalModeKey = 'claude' | 'shell'
export type TerminalStatusKey = 'idle' | 'connecting' | 'open' | 'exited' | 'closed'

/** Who holds the terminal. */
export interface TerminalRoleModel {
  role: 'writer' | 'reader'
  /** People attached, the viewer included. */
  viewers: number
  /** Who has control when the viewer only watches; null when nobody does. */
  writerActor: string | null
}

/** A dismissible message above the terminal. */
export interface TerminalNoticeModel {
  severity: 'error' | 'warning' | 'info'
  text: string
}

/**
 * The frame of a terminal (D6): mode tabs, toolbar, status and the surface. The app mounts xterm
 * and the relay into `surface`, and owns step-up.
 */
export interface SessionTerminalProps {
  mode: TerminalModeKey
  onModeChange: (mode: TerminalModeKey) => void
  status: TerminalStatusKey
  role: TerminalRoleModel | null
  /** Why a terminal cannot open on this session; null when it can. */
  unavailableReason: string | null
  notice: TerminalNoticeModel | null
  onDismissNotice: () => void
  onOpen: () => void
  onDetach: () => void
  onTakeControl: () => void
  /** The step-up dialog is showing, and it is the second ask. */
  stepUp: { again: boolean } | null
  onStepUpSignIn: () => void
  onStepUpCancel: () => void
  /** Where the app mounts the terminal. */
  surface?: ReactNode
  className?: string
}

export interface StepUpDialogProps {
  open: boolean
  /** The terminal's name ("Claude Code", "Shell"). */
  terminal: string
  again?: boolean
  onSignIn: () => void
  onCancel: () => void
  className?: string
}

// ---------------------------------------------------------------- settings

export type SettingScopeKey = 'global' | 'epic' | 'slice'
export type SettingSourceKey = 'default' | SettingScopeKey

/** The scope a settings page is for. */
export interface SettingScopeModel {
  scope: SettingScopeKey
  epicKey: string | null
  sliceKey: string | null
}

/** One setting: its effective value and where it came from. */
export interface SettingEntryItem {
  key: string
  value: TrackerJsonValue
  default: TrackerJsonValue
  source: SettingSourceKey
  /** Markdown. */
  description: string
  /** The scopes it can be set at. */
  scopes: SettingScopeKey[]
  settable: boolean
  /** The override stored at this scope; null when there is none. */
  stored: { updatedBy: string; updatedAt: string } | null
  /** Display-ready name of where the value comes from, when the scope's own name is not the one to show ("organisation"). */
  sourceLabel?: string
  /** A ceiling the organisation's plan puts on the value. */
  ceiling?: SettingCeilingModel | null
  /** Set when the ceiling held the stored value down: the value that was set. */
  clamped?: { from: TrackerJsonValue } | null
  /** The plan limit that refused the value, shown as a notice under the row. */
  refusal?: SettingRefusalModel | null
}

/** The most, or the only values, a setting may take. */
export interface SettingCeilingModel {
  max?: number
  allowed?: TrackerJsonValue[]
}

/** A plan limit that held a setting down. */
export interface SettingRefusalModel {
  limit: string
  max: number
  current?: number
  currentPlan: string
  /** The plan that lifts the limit; none when this is the highest. */
  liftedBy?: { name: string } | null
}

export interface SettingRowProps {
  entry: SettingEntryItem
  view: SettingScopeModel
  onSet: (key: string, value: TrackerJsonValue) => void
  onUnset: (key: string) => void
  pending?: boolean
  /** A plain label in place of the key. */
  label?: string
  /** The row may not be changed (the viewer lacks permission). */
  disabled?: boolean
  /** Link to the tracker-wide settings page. */
  globalSettingsHref?: string
  className?: string
}

/** What the automation may do at a scope once the human gate is applied. */
export interface AutomationPolicyModel {
  gated: boolean
  autoMerge: boolean
  autoStart: boolean
}

/** A stored value the service skipped. */
export interface IgnoredSettingItem {
  scope: SettingScopeKey
  key: string
  error: string
}

export interface SettingsViewModel extends SettingScopeModel {
  settings: SettingEntryItem[]
  policy: AutomationPolicyModel
  ignored: IgnoredSettingItem[]
}

export interface SettingsPanelProps {
  /** Undefined until loaded. */
  view?: SettingsViewModel
  loading?: boolean
  loadError?: string
  onSet: (key: string, value: TrackerJsonValue) => void
  onUnset: (key: string) => void
  /** The key being saved now. */
  pendingKey?: string | null
  error?: string | null
  deniedReason?: string | null
  globalSettingsHref?: string
  className?: string
}

export interface SettingsDrawerProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** Link to the tracker-wide settings page. */
  globalSettingsHref?: string
  className?: string
}

// ---------------------------------------------------------------- user actions, walkthrough

export type UserActionReadinessKey = 'ready' | 'stale' | 'failed' | 'writing' | 'waiting' | 'closed'

/** A step only a person can do. The list arrives in the order to show (ready first). */
export interface UserActionItem {
  stepId: string
  stepKey: string
  stepHref: string
  /** Inline markdown. */
  title: string
  status: StatusKey
  readiness: UserActionReadinessKey
  readinessLabel: string
  readinessTone: ToneKey
  /** The guide's source, else what state it is in ("Guide being written"), display-ready. */
  guideText: string
  /** Sections done of total; null when the guide has none. */
  guideProgress: TallyModel | null
  hasGuide: boolean
  walkthrough: { href: string; state: SessionStateKey } | null
}

export interface UserActionsSummaryModel {
  ready: number
  open: number
  guideMissing: number
}

export interface UserActionsPanelProps {
  actions: UserActionItem[]
  summary: UserActionsSummaryModel
  /** The guide of an action, shown when the row opens. */
  renderGuide?: (action: UserActionItem) => ReactNode
  className?: string
}

/** An epic with user actions ready. */
export interface WaitingEpicItem {
  key: string
  title: string
  ready: number
  /** Link to the epic's user actions. */
  href: string
}

export interface WaitingOnYouModel {
  ready: number
  epics: WaitingEpicItem[]
}

export interface WaitingOnYouPanelProps {
  waiting: WaitingOnYouModel
  className?: string
}

/** Why a walkthrough cannot start. */
export interface WalkthroughDenialModel {
  /** Inline markdown. */
  reason: string
  /** The walkthrough already running; null when none. */
  sessionHref: string | null
}

export interface WalkthroughBarProps {
  /** The running walkthrough session; null when none. */
  running: { id: string; state: SessionStateKey; href: string } | null
  denial: WalkthroughDenialModel | null
  onStart?: () => void
  onStop?: () => void
  pending?: boolean
  error?: string | null
  className?: string
}

// ---------------------------------------------------------------- navigation, account

/** An entry of the side navigation. */
export interface SideNavItem {
  label: string
  href: string
  selected: boolean
  /** Shows the open-request and waiting-on-you counts beside it. */
  showsInputs?: boolean
  children?: SideNavItem[]
}

export interface OpenInputsModel {
  open: number
  blocking: number
}

export interface SideNavProps {
  items: SideNavItem[]
  /** Called with the entry's href when one is chosen (close a drawer, route without a reload). */
  onNavigate?: (href: string) => void
  openInputs?: OpenInputsModel
  waitingOnYou?: number
  className?: string
}

/** An organization the person can switch to. */
export interface OrgOptionItem {
  id: string
  name: string
}

export interface AccountControlsProps {
  /** The organizations the person belongs to: the id (`org-key`) and the name shown. */
  orgs: OrgOptionItem[]
  activeOrg: string | null
  onOrgChange: (orgId: string) => void
  onSignOut: () => void
  signingOut?: boolean
  className?: string
}
