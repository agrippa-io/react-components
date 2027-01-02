import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  buildCredentialsPanelProps,
  buildSettingEntry,
  buildSettingsPanelProps,
  buildSettingsView,
} from '../fixtures'
import { CredentialsPanel } from './CredentialsPanel'
import { LiveIndicator } from './LiveIndicator'
import { SettingsDrawer } from './SettingsDrawer'
import { SettingsPanel } from './SettingsPanel'

// Settings and live organisms, in the Epic Tracker's theme (design-system-tracker-1 4.8).
const meta: Meta = {
  title: 'Tracker/Organisms/Settings and live',
  tags: ['!visual'],
  globals: { theme: 'epic-tracker' },
}
export default meta

const entries = ['autoMerge', 'adminMerge', 'mergeMethod', 'maxParallelSessions', 'decisions'].map(
  (key, i) => buildSettingEntry({ key, value: true, default: true }, i + 1),
)
const full = buildSettingsView({ settings: entries }, 1)
const base = buildSettingsPanelProps({ view: full, globalSettingsHref: '/settings' }, 1)

export const Settings: StoryObj = { render: () => <SettingsPanel {...base} /> }
export const SettingsGated: StoryObj = {
  render: () => (
    <SettingsPanel
      {...base}
      view={{ ...full, policy: { gated: true, autoMerge: false, autoStart: false } }}
    />
  ),
}
export const SettingsReadOnly: StoryObj = {
  render: () => (
    <SettingsPanel {...base} deniedReason="You need the organisation admin role to change these." />
  ),
}
export const SettingsSaveFailed: StoryObj = {
  render: () => <SettingsPanel {...base} error="Invalid value" pendingKey="autoMerge" />,
}
export const SettingsLoading: StoryObj = {
  render: () => <SettingsPanel {...base} view={undefined} loading />,
}
export const SettingsLoadFailed: StoryObj = {
  render: () => <SettingsPanel {...base} view={undefined} loadError="the service is down" />,
}

export const Drawer: StoryObj = {
  render: () => (
    <SettingsDrawer
      open
      onClose={() => undefined}
      title="Epic demo-1"
      globalSettingsHref="/settings"
    >
      <SettingsPanel {...base} />
    </SettingsDrawer>
  ),
}

export const Credentials: StoryObj = {
  render: () => <CredentialsPanel {...buildCredentialsPanelProps({}, 1)} />,
}

export const Live: StoryObj = {
  render: () => <LiveIndicator state="live" updatedAt="2026-11-21T15:04:00Z" />,
}
export const Connecting: StoryObj = { render: () => <LiveIndicator state="connecting" /> }
export const Offline: StoryObj = { render: () => <LiveIndicator state="offline" /> }
