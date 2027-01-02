import type { SettingEntryItem, SettingsViewModel } from '../../types/groupC'

/** The keys the auto-merge card shows, ahead of the groups. */
export const AUTO_MERGE_KEYS = ['autoMerge', 'adminMerge'] as const

/** Settings by topic, in registry order; keys not listed go last under Other. */
const GROUPS: { title: string; match: (key: string) => boolean }[] = [
  {
    title: 'Merging',
    match: (k) => ['mergeMethod', 'mergeRequiresChecks', 'gate', 'autoRebase'].includes(k),
  },
  {
    title: 'Sessions',
    match: (k) =>
      [
        'maxParallelSessions',
        'pauseAll',
        'epicPriority',
        'epicStages',
        'sessionBudgetUsd',
      ].includes(k) ||
      k.startsWith('model.') ||
      k.startsWith('permissionMode.'),
  },
  {
    title: 'Automation',
    match: (k) =>
      [
        'escalation',
        'decisions',
        'personOnly',
        'autoRetry',
        'autoCloseOut',
        'autoImportEpics',
        'autoStartEpics',
        'startWhenUnblocked',
        'inputTimeout',
      ].includes(k),
  },
]

export interface SettingGroup {
  title: string
  entries: SettingEntryItem[]
}

/** The rows under the auto-merge card, grouped by topic; empty groups are left out. */
export function groupSettings(entries: SettingEntryItem[]): SettingGroup[] {
  const rest = entries.filter((e) => !(AUTO_MERGE_KEYS as readonly string[]).includes(e.key))
  const groups = GROUPS.map((g) => ({
    title: g.title,
    entries: rest.filter((e) => g.match(e.key)),
  }))
  groups.push({ title: 'Other', entries: rest.filter((e) => !GROUPS.some((g) => g.match(e.key))) })
  return groups.filter((g) => g.entries.length > 0)
}

/** One line on what auto-merge does at this scope, after the human gate. */
export function describeAutoMerge(view: Pick<SettingsViewModel, 'policy' | 'settings'>): string {
  const admin = view.settings.find((e) => e.key === 'adminMerge')?.value !== false
  if (view.policy.gated) return 'Off: a human gate covers this scope, so a person merges its PRs.'
  if (!view.policy.autoMerge) return 'Off: step PRs wait for someone to merge them.'
  return admin
    ? "On: a step's PR is merged with `gh pr merge --admin` as soon as it reports in_review."
    : "On: a step's PR is merged as soon as it reports in_review, without `--admin` (branch protection applies)."
}
