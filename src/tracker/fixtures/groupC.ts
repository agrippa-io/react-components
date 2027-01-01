// Fixture builders for the session, input, settings, credentials and navigation panels
// (design-system-tracker-1 3.1, group C). Times are fixed against FIXTURE_NOW.
import { defineFixture, fixtureId, minutesAgo } from '../../fixtures'
import type {
  AccountControlsProps,
  AutomationPolicyModel,
  CredentialDialogProps,
  CredentialItem,
  CredentialProviderItem,
  CredentialsPanelProps,
  DiffLineItem,
  GuideModel,
  GuideOptionItem,
  GuideProgressItem,
  GuideRunnerProps,
  GuideSectionItem,
  HandBackFieldItem,
  IgnoredSettingItem,
  InputHistoryItem,
  InputHistoryListProps,
  InputInboxProps,
  InputOptionItem,
  InputRequestCardProps,
  InputRequestItem,
  InputRequestScopeItem,
  InputRequestsPanelProps,
  LinkModel,
  LiveCrumbItem,
  LiveRowItem,
  LiveSectionItem,
  LiveSessionCountsModel,
  LiveSessionsMenuProps,
  OpenInputsModel,
  ResolvedCredentialRow,
  SessionActionsProps,
  SessionChildItem,
  SessionComposerProps,
  SessionControlModel,
  SessionControlsProps,
  SessionCredentialsPanelProps,
  SessionHeaderModel,
  SessionHeaderProps,
  SessionNodeItem,
  SessionSummaryItem,
  SessionsPanelProps,
  SessionTerminalProps,
  SessionTranscriptProps,
  SettingEntryItem,
  SettingRowProps,
  SettingScopeModel,
  SettingsDrawerProps,
  SettingsPanelProps,
  SettingsViewModel,
  SideNavItem,
  SideNavProps,
  StepUpDialogProps,
  TerminalNoticeModel,
  TerminalRoleModel,
  ToolCallItemProps,
  ToolCallModel,
  TranscriptEntryItem,
  UserActionItem,
  UserActionsPanelProps,
  UserActionsSummaryModel,
  WaitingEpicItem,
  WaitingMessageItem,
  WaitingOnYouModel,
  WaitingOnYouPanelProps,
  WalkthroughBarProps,
  WalkthroughDenialModel,
} from '../types/groupC'

const noop = (): void => undefined
const noopAsync = (): Promise<void> => Promise.resolve()

export const buildLink = defineFixture<LinkModel>((i) => ({
  label: `Step 1.${i}`,
  href: `/steps/demo:1.${i}`,
}))

// ---------------------------------------------------------------- credentials

export const buildCredentialProvider = defineFixture<CredentialProviderItem>((i) => ({
  key: `provider-${i}`,
  name: `Provider ${i}`,
  env: `PROVIDER_${i}_TOKEN`,
  description: `Lets a session call provider ${i}`,
}))

export const buildCredential = defineFixture<CredentialItem>((i) => ({
  provider: `provider-${i}`,
  label: i % 2 ? 'work account' : null,
  connectionText: `connected · last 4 ${1000 + i}`,
  replaced: i % 2 === 0,
  changedAt: minutesAgo(60 * 24 * i),
  lastUsedAt: i % 2 ? minutesAgo(30 * i) : null,
}))

export const buildCredentialsPanelProps = defineFixture<CredentialsPanelProps>(() => ({
  title: 'Your credentials',
  description: 'Sessions you start use these first.',
  ownerText: 'your',
  providers: buildCredentialProvider.list(2),
  credentials: buildCredential.list(1),
  onSave: noopAsync,
  onRemove: noopAsync,
}))

export const buildCredentialDialogProps = defineFixture<CredentialDialogProps>(() => ({
  provider: buildCredentialProvider(undefined, 1),
  ownerText: 'your',
  current: null,
  onSave: noop,
  onCancel: noop,
}))

export const buildResolvedCredentialRow = defineFixture<ResolvedCredentialRow>((i) => ({
  provider: `provider-${i}`,
  name: `Provider ${i}`,
  env: `PROVIDER_${i}_TOKEN`,
  requested: i % 2 === 1,
  sourceText: i % 2 ? 'your own credential' : 'none connected',
  connectionText: i % 2 ? `connected · last 4 ${1000 + i}` : null,
}))

export const buildSessionCredentialsPanelProps = defineFixture<SessionCredentialsPanelProps>(
  () => ({
    epics: ['design-system-tracker-1', 'epic-tracker-2'],
    epic: 'design-system-tracker-1',
    onEpicChange: noop,
    rows: buildResolvedCredentialRow.list(2),
  }),
)

// ---------------------------------------------------------------- guide

export const buildGuideOption = defineFixture<GuideOptionItem>((i) => ({
  value: `option-${i}`,
  label: `Option ${i}`,
  description: `What option ${i} does`,
  recommended: i === 1,
}))

export const buildGuideProgress = defineFixture<GuideProgressItem>((i) => ({
  state: 'done',
  by:
    i % 2
      ? { kind: 'person', label: 'matt@example.com' }
      : { kind: 'session', href: `/sessions/${fixtureId('session', i)}` },
  note: null,
}))

export const buildGuideSection = defineFixture<GuideSectionItem>((i) => ({
  id: `section-${i}`,
  title: `Section ${i}`,
  kind: 'action',
  body: `Follow these steps for section ${i}.`,
  uiPath: ['Settings', 'Tokens'],
  url: 'https://example.com/settings',
}))

export const buildHandBackField = defineFixture<HandBackFieldItem>((i) => ({
  name: `field-${i}`,
  label: `Field ${i}`,
  kind: 'text',
  description: `What to paste for field ${i}`,
  required: true,
}))

export const buildGuide = defineFixture<GuideModel>(() => ({
  state: 'ready',
  version: 1,
  sourceText: 'Runbook setup.md · Checked 2026-01-10',
  failureReason: null,
  summary: 'Connect the **provider** to the tracker.',
  prerequisites: ['A provider account'],
  progress: { done: 1, total: 3 },
  sections: [
    { ...buildGuideSection(undefined, 1), progress: buildGuideProgress(undefined, 1) },
    buildGuideSection(
      { kind: 'command', shell: 'npm run check', runByUser: true, expect: 'exit 0' },
      2,
    ),
    buildGuideSection({ kind: 'handBack', optional: true }, 3),
  ],
  handBack: buildHandBackField.list(1),
}))

export const buildGuideRunnerProps = defineFixture<GuideRunnerProps>(() => ({
  guide: buildGuide(undefined, 1),
  stepStatus: 'in_progress',
  onProgress: noop,
  onHandBack: noop,
  handBack: { pending: false, error: null },
}))

// ---------------------------------------------------------------- input requests

export const buildInputOption = defineFixture<InputOptionItem>((i) => ({
  value: `option-${i}`,
  label: `Option ${i}`,
  description: `What option ${i} does`,
  recommended: i === 1,
}))

export const buildInputRequestScope = defineFixture<InputRequestScopeItem>(() => ({
  epicKey: 'demo-1',
  epicHref: '/epics/demo-1',
  sliceKey: '01',
  stageHref: '/stages/demo-1:01',
  itemKey: '1.1',
  stepHref: '/steps/demo-1:1.1',
}))

export const buildInputRequest = defineFixture<InputRequestItem>((i) => ({
  id: fixtureId('input', i),
  kind: 'confirm',
  state: 'open',
  title: `Ship step 1.${i}?`,
  context: 'The session finished and wants a go-ahead.',
  blocking: true,
  urgency: 'normal',
  requiresPersonLabel: null,
  expiresAt: minutesAgo(-90),
  scope: buildInputRequestScope(undefined, 1),
  sessionId: fixtureId('session', i),
  sessionHref: `/sessions/${fixtureId('session', i)}`,
  allowFreeText: false,
  options: [],
  defaultValue: null,
  recommendation: 'Yes',
  answerText: null,
  answerNote: null,
  answeredAt: null,
  answeredBy: null,
}))

export const buildInputRequestCardProps = defineFixture<InputRequestCardProps>(() => ({
  request: buildInputRequest(undefined, 1),
  onAnswer: noop,
}))

export const buildInputRequestsPanelProps = defineFixture<InputRequestsPanelProps>(() => ({
  requests: buildInputRequest.list(2),
  level: 'epic',
  onAnswer: noop,
}))

export const buildInputInboxProps = defineFixture<InputInboxProps>(() => ({
  requests: buildInputRequest.list(2),
  onAnswer: noop,
}))

// ---------------------------------------------------------------- input history

export const buildInputHistoryItem = defineFixture<InputHistoryItem>((i) => ({
  id: fixtureId('history', i),
  kind: 'answer',
  createdAt: minutesAgo(10 * i),
  actor: 'matt@example.com',
  valueText: 'Yes',
  text: null,
  scope: { label: 'Step 1.1', href: '/steps/demo-1:1.1' },
  requestHref: '/steps/demo-1:1.1#input-1',
  sessionId: fixtureId('session', i),
  sessionHref: `/sessions/${fixtureId('session', i)}`,
}))

export const buildInputHistoryListProps = defineFixture<InputHistoryListProps>(() => ({
  inputs: buildInputHistoryItem.list(2),
  kinds: [],
  onKindsChange: noop,
  sessions: [fixtureId('session', 1), fixtureId('session', 2)],
  onSessionChange: noop,
}))

// ---------------------------------------------------------------- sessions

export const buildSessionSummary = defineFixture<SessionSummaryItem>((i) => ({
  id: fixtureId('session', i),
  state: 'running',
  stateReason: null,
  modelText: 'sonnet',
  model: 'claude-sonnet-5-5',
  costText: `$${i}.25`,
  turns: 4 * i,
  lastActivityAt: minutesAgo(5 * i),
  transcriptHref: `/sessions/${fixtureId('session', i)}`,
}))

export const buildSessionNode = defineFixture<SessionNodeItem>((i) => ({
  key: `node-${i}`,
  level: 'step',
  name: `Step 1.${i}`,
  href: `/steps/demo-1:1.${i}`,
  current: buildSessionSummary(undefined, i),
  earlier: [],
  children: [],
}))

export const buildSessionsPanelProps = defineFixture<SessionsPanelProps>(() => ({
  tree: buildSessionNode({ level: 'epic', name: 'Epic', children: buildSessionNode.list(2) }, 1),
  headline: '2 running',
}))

export const buildSessionChild = defineFixture<SessionChildItem>((i) => ({
  id: fixtureId('session', i + 10),
  title: `Step 1.${i}`,
  state: 'running',
  href: `/sessions/${fixtureId('session', i + 10)}`,
}))

export const buildSessionHeader = defineFixture<SessionHeaderModel>((i) => ({
  id: fixtureId('session', i),
  title: `Step 1.${i}: wire the panel`,
  epicKey: 'demo-1',
  scope: { label: 'Step 1.1', href: '/steps/demo-1:1.1' },
  state: 'running',
  stateReason: null,
  updatedAt: minutesAgo(1),
  model: 'claude-sonnet-5-5',
  costText: '$1.25',
  turns: 12,
  inputTokensText: '120k',
  outputTokensText: '8.2k',
  cachedTokensText: '90k',
  startedAt: minutesAgo(120),
  lastActivityAt: minutesAgo(1),
  endedAt: null,
  cwd: '/work/demo',
  claudeSessionId: 'c0ffee00-0000-4000-8000-000000000001',
  parent: { id: fixtureId('session', 99), href: `/sessions/${fixtureId('session', 99)}` },
  children: buildSessionChild.list(1),
}))

export const buildSessionHeaderProps = defineFixture<SessionHeaderProps>(() => ({
  session: buildSessionHeader(undefined, 1),
  live: 'live',
}))

export const buildDiffLine = defineFixture<DiffLineItem>((i) => ({
  op: i % 2 ? '-' : '+',
  text: `line ${i}`,
}))

export const buildToolCall = defineFixture<ToolCallModel>((i) => ({
  id: fixtureId('tool', i),
  name: 'Bash',
  title: 'Bash',
  arg: 'npm test',
  summary: 'Ran 12 tests',
  inputText: 'npm test',
  result: { text: '12 passed', isError: false },
  diff: null,
  children: [],
}))

export const buildTranscriptEntry = defineFixture<TranscriptEntryItem>((i) => ({
  kind: 'user',
  sequence: i,
  at: minutesAgo(60 - i),
  text: `Message ${i}`,
  interrupted: false,
}))

export const buildToolCallItemProps = defineFixture<ToolCallItemProps>(() => ({
  call: buildToolCall(undefined, 1),
}))

export const buildSessionTranscriptProps = defineFixture<SessionTranscriptProps>(() => ({
  entries: [
    buildTranscriptEntry(undefined, 1),
    {
      kind: 'assistant',
      sequence: 2,
      at: minutesAgo(58),
      text: 'Running the tests.',
      thinking: ['Check the suite first.'],
    },
    { kind: 'tool', sequence: 3, at: minutesAgo(57), call: buildToolCall(undefined, 1) },
    { kind: 'system', sequence: 4, at: minutesAgo(56), label: 'init', detail: 'model sonnet' },
    { kind: 'notice', sequence: 5, at: minutesAgo(55), text: 'A message was delivered.' },
    {
      kind: 'result',
      sequence: 6,
      at: minutesAgo(54),
      ok: true,
      label: 'Done',
      text: 'All tests pass.',
    },
  ],
}))

export const buildWaitingMessage = defineFixture<WaitingMessageItem>((i) => ({
  key: `command-${i}`,
  at: minutesAgo(10 - i),
  text: `Please check item ${i}`,
  status: 'queued',
}))

export const buildSessionComposerProps = defineFixture<SessionComposerProps>(() => ({
  state: 'idle',
  waiting: [],
  onSend: noopAsync,
  onAction: noop,
}))

export const buildSessionActionsProps = defineFixture<SessionActionsProps>(() => ({
  state: 'running',
  onAction: noop,
}))

export const buildSessionControl = defineFixture<SessionControlModel>((i) => ({
  sessionId: fixtureId('session', i),
  kind: 'pause',
}))

export const buildLiveSessionCounts = defineFixture<LiveSessionCountsModel>(() => ({
  running: 2,
  waitingInput: 1,
  idle: 1,
  queued: 0,
  paused: 0,
  total: 4,
}))

export const buildLiveCrumb = defineFixture<LiveCrumbItem>((i) => ({
  level: (['epic', 'stage', 'step'] as const)[(i - 1) % 3]!,
  key: ['demo-1', '01', '1.1'][(i - 1) % 3]!,
  title: ['Demo epic', 'Stage one', 'Wire it'][(i - 1) % 3]!,
  href: ['/epics/demo-1', '/stages/demo-1:01', '/steps/demo-1:1.1'][(i - 1) % 3]!,
}))

export const buildLiveRow = defineFixture<LiveRowItem>((i) => ({
  sessionId: fixtureId('session', i),
  epicKey: 'demo-1',
  role: 'step',
  state: 'running',
  stateReason: null,
  crumbs: buildLiveCrumb.list(3),
  description: 'Wire the panel to the store.',
  progress: { percent: 40, label: '2 / 5 steps' },
  transcriptHref: `/sessions/${fixtureId('session', i)}`,
}))

export const buildLiveSection = defineFixture<LiveSectionItem>(() => ({
  bucket: 'running',
  label: 'Running',
  rows: buildLiveRow.list(2),
}))

export const buildLiveSessionsMenuProps = defineFixture<LiveSessionsMenuProps>(() => ({
  anchorEl: null,
  onClose: noop,
  sections: [buildLiveSection(undefined, 1)],
  onControl: noop,
}))

export const buildSessionControlsProps = defineFixture<SessionControlsProps>(() => ({
  counts: buildLiveSessionCounts(undefined, 1),
  paused: false,
  onPausedChange: noop,
}))

export const buildTerminalRole = defineFixture<TerminalRoleModel>(() => ({
  role: 'writer',
  viewers: 1,
  writerActor: null,
}))

export const buildTerminalNotice = defineFixture<TerminalNoticeModel>((i) => ({
  severity: 'info',
  text: `Notice ${i}`,
}))

export const buildSessionTerminalProps = defineFixture<SessionTerminalProps>(() => ({
  mode: 'claude',
  onModeChange: noop,
  status: 'idle',
  role: null,
  unavailableReason: null,
  notice: null,
  onDismissNotice: noop,
  onOpen: noop,
  onDetach: noop,
  onTakeControl: noop,
  stepUp: null,
  onStepUpSignIn: noop,
  onStepUpCancel: noop,
}))

export const buildStepUpDialogProps = defineFixture<StepUpDialogProps>(() => ({
  open: true,
  terminal: 'Claude Code',
  onSignIn: noop,
  onCancel: noop,
}))

// ---------------------------------------------------------------- settings

export const buildSettingScope = defineFixture<SettingScopeModel>(() => ({
  scope: 'epic',
  epicKey: 'demo-1',
  sliceKey: null,
}))

export const buildSettingEntry = defineFixture<SettingEntryItem>((i) => ({
  key: `setting${i}`,
  value: true,
  default: false,
  source: 'epic',
  description: `What setting ${i} switches`,
  scopes: ['global', 'epic'],
  settable: true,
  stored: { updatedBy: 'matt@example.com', updatedAt: minutesAgo(30 * i) },
}))

export const buildSettingRowProps = defineFixture<SettingRowProps>(() => ({
  entry: buildSettingEntry(undefined, 1),
  view: buildSettingScope(undefined, 1),
  onSet: noop,
  onUnset: noop,
}))

export const buildAutomationPolicy = defineFixture<AutomationPolicyModel>(() => ({
  gated: false,
  autoMerge: true,
  autoStart: false,
}))

export const buildIgnoredSetting = defineFixture<IgnoredSettingItem>((i) => ({
  scope: 'epic',
  key: `old${i}`,
  error: 'unknown key',
}))

export const buildSettingsView = defineFixture<SettingsViewModel>(() => ({
  ...buildSettingScope(undefined, 1),
  settings: [
    buildSettingEntry({ key: 'autoMerge' }, 1),
    buildSettingEntry({ key: 'mergeMethod', value: 'squash', default: 'auto' }, 2),
  ],
  policy: buildAutomationPolicy(undefined, 1),
  ignored: buildIgnoredSetting.list(1),
}))

export const buildSettingsPanelProps = defineFixture<SettingsPanelProps>(() => ({
  view: buildSettingsView(undefined, 1),
  onSet: noop,
  onUnset: noop,
}))

export const buildSettingsDrawerProps = defineFixture<SettingsDrawerProps>(() => ({
  open: true,
  onClose: noop,
  title: 'Settings for demo-1',
  children: null,
  globalSettingsHref: '/settings',
}))

// ---------------------------------------------------------------- user actions, walkthrough

export const buildUserAction = defineFixture<UserActionItem>((i) => ({
  stepId: `demo-1:2.${i}`,
  stepKey: `2.${i}`,
  stepHref: `/steps/demo-1:2.${i}`,
  title: `Create the \`token\` ${i}`,
  status: 'planned',
  readiness: 'ready',
  readinessLabel: 'Ready',
  readinessTone: 'done',
  guideText: 'Runbook setup.md',
  guideProgress: { done: 1, total: 3 },
  hasGuide: true,
  walkthrough: { href: `/sessions/${fixtureId('session', i)}`, state: 'running' },
}))

export const buildUserActionsSummary = defineFixture<UserActionsSummaryModel>(() => ({
  ready: 1,
  open: 2,
  guideMissing: 1,
}))

export const buildUserActionsPanelProps = defineFixture<UserActionsPanelProps>(() => ({
  actions: buildUserAction.list(2),
  summary: buildUserActionsSummary(undefined, 1),
}))

export const buildWaitingEpic = defineFixture<WaitingEpicItem>((i) => ({
  key: `epic-${i}`,
  title: `Epic ${i}`,
  ready: i,
  href: `/epics/epic-${i}`,
}))

export const buildWaitingOnYou = defineFixture<WaitingOnYouModel>(() => ({
  ready: 3,
  epics: buildWaitingEpic.list(2),
}))

export const buildWaitingOnYouPanelProps = defineFixture<WaitingOnYouPanelProps>(() => ({
  waiting: buildWaitingOnYou(undefined, 1),
}))

export const buildWalkthroughDenial = defineFixture<WalkthroughDenialModel>(() => ({
  reason: 'A walkthrough **is running**.',
  sessionHref: '/sessions/session-0001',
}))

export const buildWalkthroughBarProps = defineFixture<WalkthroughBarProps>(() => ({
  running: null,
  denial: null,
}))

// ---------------------------------------------------------------- navigation, account

export const buildSideNavItem = defineFixture<SideNavItem>((i) => ({
  label: `Page ${i}`,
  href: `/page-${i}`,
  selected: i === 1,
}))

export const buildOpenInputs = defineFixture<OpenInputsModel>(() => ({ open: 3, blocking: 1 }))

export const buildSideNavProps = defineFixture<SideNavProps>(() => ({
  items: [
    buildSideNavItem(undefined, 1),
    buildSideNavItem({ showsInputs: true, children: [buildSideNavItem(undefined, 3)] }, 2),
  ],
  openInputs: buildOpenInputs(undefined, 1),
  waitingOnYou: 2,
}))

export const buildAccountControlsProps = defineFixture<AccountControlsProps>(() => ({
  orgs: [
    { id: 'org_demo', name: 'Demo' },
    { id: 'org_other', name: 'Other' },
  ],
  activeOrg: 'org_demo',
  onOrgChange: noop,
  onSignOut: noop,
}))
