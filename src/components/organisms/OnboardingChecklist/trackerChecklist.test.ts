import { describe, expect, it } from 'vitest'

import {
  TRACKER_CHECKLIST_COPY,
  TRACKER_CHECKLIST_KEYS,
  trackerChecklistItems,
} from './trackerChecklist'

describe('trackerChecklistItems', () => {
  it('has copy for every milestone', () => {
    expect(Object.keys(TRACKER_CHECKLIST_COPY)).toEqual([...TRACKER_CHECKLIST_KEYS])
  })

  it('marks reached milestones done with their day, and links open ones the app names', () => {
    const items = trackerChecklistItems(
      [
        { key: 'email_verified', reachedAt: '2026-12-31T09:00:00.000Z' },
        { key: 'runner_connected', reachedAt: null },
        { key: 'first_epic_created', reachedAt: null },
        { key: 'first_step_merged', reachedAt: null },
      ],
      { links: { runner_connected: '/settings/install', first_step_merged: '/x' } },
    )
    expect(items[0]).toMatchObject({
      key: 'email_verified',
      done: true,
      doneText: 'Done 2026-12-31',
    })
    expect(items[0]!.action).toBeUndefined()
    expect(items[1]).toMatchObject({
      done: false,
      action: { label: 'Install the runner', to: '/settings/install' },
    })
    // No link given: no button. No action text in the copy: no button either.
    expect(items[2]!.action).toBeUndefined()
    expect(items[3]!.action).toBeUndefined()
  })

  it('takes a done-text formatter, and leaves out a key it does not know', () => {
    const items = trackerChecklistItems(
      [
        { key: 'email_verified', reachedAt: '2026-12-31T09:00:00.000Z' },
        { key: 'something_new', reachedAt: null },
      ],
      { doneText: () => 'Finished' },
    )
    expect(items).toHaveLength(1)
    expect(items[0]!.doneText).toBe('Finished')
  })

  it('works with no options', () => {
    expect(trackerChecklistItems([])).toEqual([])
  })
})
