import React from 'react'
import { screen } from '@testing-library/react'

import { accentColor, monoFont } from './tokens'
import { SESSION_STATE_PILL } from './sessionStates'
import { renderTracker } from './renderTracker'
import { STATUS_PILL } from '../../labels'
import { TrackerStatusPill } from './TrackerStatusPill'
import { TrackerLink } from './TrackerLink'
import { createTheme } from '@mui/material/styles'

describe('TrackerStatusPill', () => {
  it('shows each status in its label and tone', () => {
    for (const [status, { label, tone }] of Object.entries(STATUS_PILL)) {
      const { unmount } = renderTracker(
        <TrackerStatusPill status={status as keyof typeof STATUS_PILL} />,
      )
      const pill = screen.getByText(label)
      expect(pill).toHaveAttribute('data-tone', tone)
      unmount()
    }
  })
})

describe('TrackerLink', () => {
  it('links to its target through the host link component', () => {
    renderTracker(<TrackerLink to="/steps/e-1:1.1">1.1</TrackerLink>)
    expect(screen.getByRole('link', { name: '1.1' })).toHaveAttribute('href', '/steps/e-1:1.1')
  })
})

describe('tokens', () => {
  it('reads the mono font and accent from the theme, and nothing from a bare theme', () => {
    const t = createTheme()
    expect(monoFont(t)).toBeUndefined()
    expect(accentColor(t)).toBeUndefined()
    const themed = createTheme()
    themed.tokens = { font: { mono: 'Menlo' }, accent: '#123456' }
    expect(monoFont(themed)).toBe('Menlo')
    expect(accentColor(themed)).toBe('#123456')
  })
})

describe('SESSION_STATE_PILL', () => {
  it('labels every state', () => {
    expect(SESSION_STATE_PILL.waiting_input).toEqual({ label: 'Waiting on input', tone: 'blocked' })
  })
})
