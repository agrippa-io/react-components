import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Table, TableBody } from '@mui/material'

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
import { Money } from './Money'
import { ProgressBar } from './ProgressBar'
import { SourceChip } from './SourceChip'
import { Spinner } from './Spinner'
import { StatusPill } from './StatusPill'
import { TonePill } from './TonePill'
import { UserAvatar } from './UserAvatar'

const meta: Meta = { title: 'Atoms/All', parameters: { layout: 'padded' } }
export default meta

const row = { display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' as const }
const tones = ['success', 'info', 'warning', 'error', 'neutral', 'muted']

/**
 * Every atom once, with fixed props: the sheet the theme pages show next to a
 * palette, so a theme reads on real elements. No hard-coded theme.
 */
export const Default: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }} data-testid="atoms-sheet">
      <Eyebrow>Atoms · every one</Eyebrow>
      <div style={row}>
        <AppLink to="/atoms">App link</AppLink>
        <ExternalLink href="https://example.com">External link</ExternalLink>
        <InlineCode>npm run build</InlineCode>
        <Money cents={123456} currency="USD" />
      </div>
      <div style={row}>
        {tones.map((t) => (
          <TonePill key={t} tone={t} label={t} />
        ))}
        <StatusPill status="past_due" tones={{ past_due: 'warning' }} size="md" />
        <CountBadge count={3} />
        <CountBadge count={120} tone="error" />
        <CheckBadge status="pass" label="Pass" />
        <CheckBadge status="partial" label="Partial" />
        <CheckBadge status="missing" label="Missing" />
        <EnvironmentChip kind="prod" name="prod" />
        <SourceChip origin="here" label="set here" />
        <SourceChip origin="default" label="default" />
      </div>
      <div style={row}>
        <UserAvatar user={{ displayName: 'Ada Lovelace' }} />
        <LiveDot />
        <LiveDot live={false} />
        <Spinner />
        <div style={{ width: 160 }}>
          <ProgressBar value={40} label="Progress" />
        </div>
      </div>
      <InlineAlert severity="warning" title="Heads up">
        Something needs a look.
      </InlineAlert>
      <DeniedNote reason="You need the billing capability to change this." />
      <Table size="small">
        <TableBody>
          <KeyValue label="Plan">Team</KeyValue>
          <KeyValue label="Renews">Jan 1</KeyValue>
        </TableBody>
      </Table>
    </div>
  ),
}
