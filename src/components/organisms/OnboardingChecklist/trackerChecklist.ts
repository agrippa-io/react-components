import type { OnboardingChecklistItem } from './OnboardingChecklist'

/** The journey service's tracker milestones, in the order a person reaches them (signup-1 5.1). */
export const TRACKER_CHECKLIST_KEYS = [
  'email_verified',
  'organization_created',
  'runner_connected',
  'checks_passed',
  'first_epic_created',
  'first_session_started',
  'first_step_merged',
] as const

export type TrackerChecklistKey = (typeof TRACKER_CHECKLIST_KEYS)[number]

/** One milestone as the journey service sends it. */
export interface TrackerChecklistMilestone {
  key: string
  /** When it was reached (ISO 8601); null while it is not. */
  reachedAt: string | null
}

interface Copy {
  title: string
  hint: string
  action?: string
}

/** What each tracker milestone says, so the tracker and the portal show the same words. */
export const TRACKER_CHECKLIST_COPY: Record<TrackerChecklistKey, Copy> = {
  email_verified: { title: 'Verify your email', hint: 'Open the link we sent you.' },
  organization_created: {
    title: 'Create your organisation',
    hint: 'Your work and your runner belong to an organisation.',
  },
  runner_connected: {
    title: 'Connect a runner',
    hint: 'The runner runs Claude on your machine.',
    action: 'Install the runner',
  },
  checks_passed: {
    title: 'Pass the runner checks',
    hint: 'The runner checks your tools and credentials.',
    action: 'See the checks',
  },
  first_epic_created: {
    title: 'Create your first epic',
    hint: 'Import one, or start from the sample.',
    action: 'New epic',
  },
  first_session_started: {
    title: 'Start your first session',
    hint: 'Play an epic to put Claude to work.',
    action: 'Run the sample',
  },
  first_step_merged: {
    title: 'Merge your first step',
    hint: 'A finished step opens a pull request that merges.',
  },
}

export interface TrackerChecklistItemsOptions {
  /** Where each open milestone leads, per app; a milestone with no link here shows no button. */
  links?: Partial<Record<TrackerChecklistKey, string>>
  /** The text of a reached milestone. Default: `Done YYYY-MM-DD`. */
  doneText?: (reachedAt: string) => string
}

const isoDay = (iso: string): string => `Done ${new Date(iso).toISOString().slice(0, 10)}`

/** The journey service's milestones as checklist items, in the order given; an unknown key is left out. */
export function trackerChecklistItems(
  milestones: TrackerChecklistMilestone[],
  { links = {}, doneText = isoDay }: TrackerChecklistItemsOptions = {},
): OnboardingChecklistItem[] {
  return milestones.flatMap((m) => {
    const copy = TRACKER_CHECKLIST_COPY[m.key as TrackerChecklistKey]
    if (!copy) return []
    const to = links[m.key as TrackerChecklistKey]
    const item: OnboardingChecklistItem = {
      key: m.key,
      title: copy.title,
      hint: copy.hint,
      done: m.reachedAt !== null,
    }
    if (m.reachedAt !== null) item.doneText = doneText(m.reachedAt)
    if (to && copy.action) item.action = { label: copy.action, to }
    return [item]
  })
}
