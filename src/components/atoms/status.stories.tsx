import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { CheckBadge } from './CheckBadge'
import { CountBadge } from './CountBadge'
import { EnvironmentChip } from './EnvironmentChip'
import { SourceChip } from './SourceChip'
import { StatusPill } from './StatusPill'
import { TonePill } from './TonePill'

const meta: Meta = { title: 'Atoms/Status' }
export default meta

const tones = ['success', 'info', 'warning', 'error', 'neutral', 'muted']
const row = {
  display: 'flex',
  gap: 8,
  alignItems: 'center',
  flexWrap: 'wrap' as const,
  marginBottom: 12,
}

export const Default: StoryObj = {
  render: () => (
    <div>
      <div style={row}>
        {tones.map((t) => (
          <TonePill key={t} tone={t} label={t} />
        ))}
      </div>
      <div style={row}>
        {tones.map((t) => (
          <TonePill key={t} tone={t} label={t} size="md" variant="solid" />
        ))}
      </div>
      <div style={row}>
        {tones.map((t) => (
          <TonePill key={t} tone={t} label={t} size="md" variant="outline" />
        ))}
      </div>
      <div style={row}>
        <StatusPill
          status="past_due"
          domain="subscription"
          tones={{ past_due: 'warning' }}
          size="md"
          variant="solid"
        />
        <StatusPill status="unheard_of" />
      </div>
      <div style={row}>
        <CountBadge count={3} />
        <CountBadge count={120} tone="error" />
        <CheckBadge status="pass" label="Pass" />
        <CheckBadge status="partial" label="Partial" />
        <CheckBadge status="missing" label="Missing" />
      </div>
      <div style={row}>
        {['prod', 'staging', 'e2e', 'dev', 'local'].map((k) => (
          <EnvironmentChip key={k} kind={k} name={k} />
        ))}
      </div>
      <div style={row}>
        <SourceChip origin="here" label="set here" />
        <SourceChip origin="inherited" label="from global" />
        <SourceChip origin="default" label="default" />
      </div>
    </div>
  ),
}
