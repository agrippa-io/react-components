import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  buildDiffLine,
  buildSessionComposerProps,
  buildSessionCredentialsPanelProps,
  buildSessionHeaderProps,
  buildSessionNode,
  buildSessionTerminalProps,
  buildSessionTranscriptProps,
  buildSessionsPanelProps,
  buildTerminalNotice,
  buildTerminalRole,
  buildToolCall,
  buildWaitingMessage,
} from '../fixtures'
import { SessionComposer } from './SessionComposer'
import { SessionCredentialsPanel } from './SessionCredentialsPanel'
import { SessionHeader } from './SessionHeader'
import { SessionsPanel } from './SessionsPanel'
import { SessionTerminalFrame } from './SessionTerminalFrame'
import { SessionTranscript } from './SessionTranscript'
import { ToolCallItem } from './ToolCallItem'

// The session panels in the Epic Tracker's own theme (design-system-tracker-1 4.4).
const meta: Meta = {
  title: 'Organisms/Tracker/Session',
  globals: { theme: 'epic-tracker' },
  tags: ['!visual'],
}
export default meta

const NOW = Date.parse('2026-12-30T12:00:00Z')

export const Header: StoryObj = {
  render: () => <SessionHeader {...buildSessionHeaderProps({}, 1)} />,
}

export const HeaderEnded: StoryObj = {
  render: () => {
    const base = buildSessionHeaderProps({}, 1)
    return (
      <SessionHeader
        {...base}
        live="offline"
        session={{
          ...base.session,
          state: 'failed',
          stateReason: 'The runner lost the process',
          endedAt: '2026-12-30T10:00:00Z',
          parent: null,
          children: [],
        }}
      />
    )
  },
}

export const Sessions: StoryObj = {
  render: () => <SessionsPanel {...buildSessionsPanelProps({}, 1)} now={NOW} />,
}

export const SessionsWithEarlierAttempts: StoryObj = {
  render: () => (
    <SessionsPanel
      tree={buildSessionNode(
        {
          level: 'epic',
          name: 'Epic',
          href: null,
          earlier: ['failed', 'stopped'],
          children: [buildSessionNode({ current: null }, 2)],
        },
        1,
      )}
      headline="1 running"
      now={NOW}
    />
  ),
}

export const SessionsEmpty: StoryObj = { render: () => <SessionsPanel tree={null} /> }
export const SessionsLoading: StoryObj = { render: () => <SessionsPanel tree={null} loading /> }
export const SessionsError: StoryObj = {
  render: () => <SessionsPanel tree={null} error="The service did not answer" />,
}

export const ToolCall: StoryObj = { render: () => <ToolCallItem call={buildToolCall({}, 1)} /> }

export const ToolCallEdit: StoryObj = {
  render: () => (
    <ToolCallItem
      call={buildToolCall(
        {
          name: 'Edit',
          title: 'Update',
          arg: 'src/a.ts',
          summary: 'Added 1 line, removed 1',
          diff: [
            buildDiffLine({ op: ' ', text: 'keep' }, 1),
            buildDiffLine({ op: '-', text: 'old' }, 2),
            buildDiffLine({ op: '+', text: 'new' }, 3),
          ],
        },
        1,
      )}
    />
  ),
}

export const ToolCallFailed: StoryObj = {
  render: () => (
    <ToolCallItem
      call={buildToolCall({ summary: 'Error: exit 1', result: { text: 'boom', isError: true } }, 1)}
    />
  ),
}

export const ToolCallRunning: StoryObj = {
  render: () => <ToolCallItem call={buildToolCall({ summary: 'Running…', result: null }, 1)} />,
}

export const Transcript: StoryObj = {
  render: () => (
    <SessionTranscript
      {...buildSessionTranscriptProps({}, 1)}
      renderMarkdown={(t) => <span>{t}</span>}
    />
  ),
}

export const TranscriptEmpty: StoryObj = { render: () => <SessionTranscript entries={[]} /> }

export const Composer: StoryObj = {
  render: () => <SessionComposer {...buildSessionComposerProps({}, 1)} />,
}

export const ComposerBusy: StoryObj = {
  render: () => (
    <SessionComposer
      {...buildSessionComposerProps(
        { state: 'running', waiting: buildWaitingMessage.list(2), error: 'The service refused it' },
        1,
      )}
    />
  ),
}

export const ComposerEnded: StoryObj = {
  render: () => <SessionComposer {...buildSessionComposerProps({ state: 'stopped' }, 1)} />,
}
export const ComposerDenied: StoryObj = {
  render: () => (
    <SessionComposer
      {...buildSessionComposerProps({ deniedReason: 'You cannot operate this epic' }, 1)}
    />
  ),
}

export const Credentials: StoryObj = {
  render: () => <SessionCredentialsPanel {...buildSessionCredentialsPanelProps({}, 1)} />,
}
export const CredentialsLoading: StoryObj = {
  render: () => (
    <SessionCredentialsPanel
      {...buildSessionCredentialsPanelProps({ rows: undefined, loading: true }, 1)}
    />
  ),
}
export const CredentialsNoEpics: StoryObj = {
  render: () => (
    <SessionCredentialsPanel
      {...buildSessionCredentialsPanelProps({ epics: [], epic: null, rows: undefined }, 1)}
    />
  ),
}

const Surface = () => <div style={{ height: 160, background: '#0d1117', borderRadius: 4 }} />

export const Terminal: StoryObj = {
  render: () => (
    <SessionTerminalFrame {...buildSessionTerminalProps({ surface: <Surface /> }, 1)} />
  ),
}
export const TerminalOpen: StoryObj = {
  render: () => (
    <SessionTerminalFrame
      {...buildSessionTerminalProps(
        { status: 'open', role: buildTerminalRole({ viewers: 2 }, 1), surface: <Surface /> },
        1,
      )}
    />
  ),
}
export const TerminalReader: StoryObj = {
  render: () => (
    <SessionTerminalFrame
      {...buildSessionTerminalProps(
        {
          status: 'open',
          role: buildTerminalRole({ role: 'reader', writerActor: 'sam', viewers: 2 }, 1),
          surface: <Surface />,
        },
        1,
      )}
    />
  ),
}
export const TerminalUnavailable: StoryObj = {
  render: () => (
    <SessionTerminalFrame
      {...buildSessionTerminalProps(
        {
          unavailableReason: 'The session has no Claude session id yet',
          notice: buildTerminalNotice({ severity: 'warning' }, 1),
          surface: <Surface />,
        },
        1,
      )}
    />
  ),
}
