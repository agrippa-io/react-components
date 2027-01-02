import React from 'react'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { renderTracker } from '../../molecules/shared/renderTracker'
import {
  buildSettingEntry,
  buildSettingsPanelProps,
  buildSettingsView,
} from '../../fixtures/groupC'
import type { SettingsPanelProps, SettingsViewModel } from '../../types/groupC'
import { describeAutoMerge, groupSettings } from './settingGroups'
import { SettingsPanel } from './SettingsPanel'

const entries = (...keys: string[]) =>
  keys.map((key, i) => buildSettingEntry({ key, value: true, default: true }, i + 1))
const view = (over: Partial<SettingsViewModel> = {}) =>
  buildSettingsView(
    {
      settings: entries(
        'autoMerge',
        'adminMerge',
        'mergeMethod',
        'maxParallelSessions',
        'decisions',
        'somethingNew',
      ),
      ignored: [],
      ...over,
    },
    1,
  )
const props = (over: Partial<SettingsPanelProps> = {}) =>
  buildSettingsPanelProps({ view: view(), onSet: vi.fn(), onUnset: vi.fn(), ...over })

describe('SettingsPanel', () => {
  it('the auto-merge card leads, then the groups by topic with the rest under Other', async () => {
    renderTracker(<SettingsPanel {...props()} />)
    const card = screen.getByRole('region', { name: 'Auto-merge' })
    expect(within(card).getByTestId('auto-merge-state')).toHaveTextContent('on')
    await waitFor(() =>
      expect(card).toHaveTextContent(
        'merged with gh pr merge --admin as soon as it reports in_review',
      ),
    )
    expect(within(card).getByRole('checkbox', { name: 'autoMerge' })).toBeChecked()
    expect(screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'))).toEqual([
      'Auto-merge',
      'Merging',
      'Sessions',
      'Automation',
      'Other',
    ])
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('off, and off under a human gate; the pending key is disabled', () => {
    const { unmount } = renderTracker(
      <SettingsPanel
        {...props({
          view: view({ policy: { gated: false, autoMerge: false, autoStart: false } }),
          pendingKey: 'adminMerge',
        })}
      />,
    )
    expect(screen.getByTestId('auto-merge-state')).toHaveTextContent('off')
    expect(screen.getByText(/step PRs wait for someone/)).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'adminMerge' })).toBeDisabled()
    expect(screen.getByRole('checkbox', { name: 'autoMerge' })).not.toBeDisabled()
    unmount()
    renderTracker(
      <SettingsPanel
        {...props({ view: view({ policy: { gated: true, autoMerge: false, autoStart: false } }) })}
      />,
    )
    expect(screen.getByTestId('auto-merge-state')).toHaveTextContent('off · human gate')
  })

  it('a refused write shows above; loading and a failed load say so; no view renders nothing', () => {
    const { unmount } = renderTracker(<SettingsPanel {...props({ error: 'Invalid value' })} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save: Invalid value')
    unmount()
    const loading = renderTracker(<SettingsPanel {...props({ loading: true })} />)
    expect(screen.getByLabelText('Loading settings')).toBeInTheDocument()
    loading.unmount()
    const failed = renderTracker(<SettingsPanel {...props({ loadError: 'down' })} />)
    expect(screen.getByText('Could not load the settings: down')).toBeInTheDocument()
    failed.unmount()
    const empty = renderTracker(<SettingsPanel {...props({ view: undefined })} />)
    expect(empty.container.querySelector('section')).toBeNull()
  })

  it('without the adminMerge key the card still renders', () => {
    renderTracker(<SettingsPanel {...props({ view: view({ settings: entries('autoMerge') }) })} />)
    expect(screen.getByRole('checkbox', { name: 'autoMerge' })).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: 'adminMerge' })).toBeNull()
  })

  it('lists skipped rows; those at this scope can be removed', async () => {
    const onUnset = vi.fn()
    const v = view({
      ignored: [
        { scope: 'epic', key: 'retired', error: 'Unknown setting "retired"' },
        { scope: 'global', key: 'old', error: 'Unknown setting "old"' },
      ],
    })
    renderTracker(<SettingsPanel {...props({ view: { ...v, scope: 'epic' }, onUnset })} />)
    expect(screen.getByText(/Stored values the service skipped/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Remove old' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Remove retired' }))
    expect(onUnset).toHaveBeenCalledWith('retired')
  })

  it('deniedReason: read-only, the values still shown, the reason above', () => {
    renderTracker(
      <SettingsPanel
        {...props({
          deniedReason: 'No admin',
          view: { ...view({ ignored: [{ scope: 'epic', key: 'x', error: 'e' }] }), scope: 'epic' },
        })}
      />,
    )
    expect(screen.getByTestId('denied-note')).toHaveTextContent('No admin')
    expect(screen.getByRole('checkbox', { name: 'autoMerge' })).toBeChecked()
    for (const box of screen.getAllByRole('checkbox')) expect(box).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Remove x' })).toBeDisabled()
  })
})

describe('settingGroups', () => {
  it('groups by topic, leaves out the auto-merge keys and empty groups', () => {
    const groups = groupSettings(
      entries('autoMerge', 'gate', 'model.step', 'permissionMode.step', 'personOnly', 'zzz'),
    )
    expect(groups.map((g) => [g.title, g.entries.map((e) => e.key)])).toEqual([
      ['Merging', ['gate']],
      ['Sessions', ['model.step', 'permissionMode.step']],
      ['Automation', ['personOnly']],
      ['Other', ['zzz']],
    ])
    expect(groupSettings(entries('autoMerge'))).toEqual([])
  })

  it('describes auto-merge for the gate, off, on and on without --admin', () => {
    const base = view()
    expect(
      describeAutoMerge({ ...base, policy: { gated: true, autoMerge: false, autoStart: false } }),
    ).toMatch(/human gate/)
    expect(
      describeAutoMerge({ ...base, policy: { gated: false, autoMerge: false, autoStart: false } }),
    ).toMatch(/wait for someone/)
    expect(describeAutoMerge(base)).toMatch(/--admin/)
    const noAdmin = {
      ...base,
      settings: [buildSettingEntry({ key: 'adminMerge', value: false }, 1)],
    }
    expect(describeAutoMerge(noAdmin)).toMatch(/without `--admin`/)
  })
})
