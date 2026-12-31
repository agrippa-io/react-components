import React from 'react'
import { render } from '@testing-library/react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { describe, expect, it } from 'vitest'

import { AppLink } from './AppLink'
import { CheckBadge } from './CheckBadge'
import { CountBadge } from './CountBadge'
import { DeniedNote } from './DeniedNote'
import { EnvironmentChip } from './EnvironmentChip'
import { ExternalLink } from './ExternalLink'
import { Eyebrow } from './Eyebrow'
import { InlineAlert } from './InlineAlert'
import { InlineCode } from './InlineCode'
import { KeyValue } from './KeyValue'
import { LiveDot } from './LiveDot'
import { MainContentProgressBar } from './MainContentProgressBar'
import { Money } from './Money'
import { ProgressBar } from './ProgressBar'
import { SourceChip } from './SourceChip'
import { Spinner } from './Spinner'
import { StatusPill } from './StatusPill'
import { SvgLink } from './SvgLink'
import { TonePill } from './TonePill'
import { UserAvatar } from './UserAvatar'

const theme = createTheme()
theme.tokens = { status: {}, environment: {}, line: {} } as typeof theme.tokens
const view = (el: React.ReactElement) => render(<ThemeProvider theme={theme}>{el}</ThemeProvider>)

// Atoms with a default id keep it (a kit and the UI catalog read it); `ui` replaces it.
const withDefault: [string, string, (ui?: string) => React.ReactElement][] = [
  ['tone-pill', 'TonePill', (ui) => <TonePill tone="info" label="x" ui={ui} />],
  ['tone-pill', 'StatusPill', (ui) => <StatusPill status="x" ui={ui} />],
  ['count-badge', 'CountBadge', (ui) => <CountBadge count={2} ui={ui} />],
  ['check-badge', 'CheckBadge', (ui) => <CheckBadge status="pass" label="x" ui={ui} />],
  ['environment-chip', 'EnvironmentChip', (ui) => <EnvironmentChip kind="dev" name="x" ui={ui} />],
  ['source-chip', 'SourceChip', (ui) => <SourceChip origin="here" label="x" ui={ui} />],
  ['inline-alert', 'InlineAlert', (ui) => <InlineAlert ui={ui}>x</InlineAlert>],
  ['live-dot', 'LiveDot', (ui) => <LiveDot ui={ui} />],
  ['spinner', 'Spinner', (ui) => <Spinner ui={ui} />],
  ['progress-bar', 'ProgressBar', (ui) => <ProgressBar value={1} ui={ui} />],
  [
    'main-content-progress-bar',
    'MainContentProgressBar',
    (ui) => <MainContentProgressBar ui={ui} />,
  ],
  [
    'key-value',
    'KeyValue',
    (ui) => (
      <table>
        <tbody>
          <KeyValue label="k" ui={ui}>
            v
          </KeyValue>
        </tbody>
      </table>
    ),
  ],
]

// Atoms with no default id: emitted only when `ui` is given.
const optional: [string, (ui?: string) => React.ReactElement][] = [
  ['Eyebrow', (ui) => <Eyebrow ui={ui}>x</Eyebrow>],
  ['InlineCode', (ui) => <InlineCode ui={ui}>x</InlineCode>],
  ['Money', (ui) => <Money cents={1} currency="USD" ui={ui} />],
  [
    'ExternalLink',
    (ui) => (
      <ExternalLink href="https://a.io" ui={ui}>
        x
      </ExternalLink>
    ),
  ],
  [
    'ExternalLink (text)',
    (ui) => (
      <ExternalLink href="/a" ui={ui}>
        x
      </ExternalLink>
    ),
  ],
  [
    'SvgLink',
    (ui) => (
      <SvgLink to="/a" label="a" ui={ui}>
        x
      </SvgLink>
    ),
  ],
  [
    'AppLink',
    (ui) => (
      <AppLink to="/a" ui={ui}>
        x
      </AppLink>
    ),
  ],
  ['DeniedNote', (ui) => <DeniedNote reason="no" ui={ui} />],
  ['UserAvatar (initials)', (ui) => <UserAvatar user={{ displayName: 'Ada L' }} ui={ui} />],
  [
    'UserAvatar (picture)',
    (ui) => <UserAvatar user={{ displayName: 'Ada', avatarUrl: '/a.png' }} ui={ui} />,
  ],
]

describe('atom ids', () => {
  it.each(withDefault)('%s on %s keeps its default and takes `ui`', (id, _name, make) => {
    const a = view(make())
    expect(a.container.querySelector(`[data-ui="${id}"]`)).not.toBeNull()
    a.unmount()
    const b = view(make('custom'))
    expect(b.container.querySelector('[data-ui="custom"]')).not.toBeNull()
    expect(b.container.querySelector(`[data-ui="${id}"]`)).toBeNull()
  })

  it.each(optional)('%s emits `data-ui` only when given', (_name, make) => {
    const a = view(make())
    expect(a.container.querySelector('[data-ui]')).toBeNull()
    a.unmount()
    const b = view(make('custom'))
    expect(b.container.querySelector('[data-ui="custom"]')).not.toBeNull()
  })
})
