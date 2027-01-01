import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { DesignSystemProvider } from '../../provider/DesignSystemProvider'
import {
  buildInputHistoryItem,
  buildInputHistoryListProps,
  buildInputInboxProps,
  buildInputOption,
  buildInputRequest,
  buildInputRequestScope,
  buildInputRequestsPanelProps,
  buildWaitingOnYou,
} from '../fixtures'
import { InputHistoryList } from './InputHistoryList'
import { InputInbox } from './InputInbox'
import { InputRequestCard } from './InputRequestCard'
import { InputRequestsPanel } from './InputRequestsPanel'
import { WaitingOnYouPanel } from './WaitingOnYouPanel'

// The input organisms in the Epic Tracker's theme (design-system-tracker-1 4.5).
// The clock is fixed so the count-down is the same in every screenshot.
const NOW = Date.parse('2026-11-21T10:00:00Z')
const soon = '2026-11-21T11:30:00Z'
const meta: Meta = { title: 'Tracker/Organisms/Inputs', globals: { theme: 'epic-tracker' } }
export default meta

const noop = () => undefined
const frame = (children: React.ReactNode) => (
  <DesignSystemProvider now={() => new Date(NOW)}>
    <div style={{ display: 'grid', gap: 16, maxWidth: 720 }}>{children}</div>
  </DesignSystemProvider>
)
const req = (over: Parameters<typeof buildInputRequest>[0], i = 1) =>
  buildInputRequest({ expiresAt: soon, ...over }, i)
const options = buildInputOption.list(3)

export const CardConfirm: StoryObj = {
  render: () => frame(<InputRequestCard request={req({})} onAnswer={noop} />),
}
export const CardApproval: StoryObj = {
  render: () =>
    frame(
      <InputRequestCard
        request={req({ kind: 'approval', urgency: 'high', requiresPersonLabel: 'Spending' })}
        onAnswer={noop}
      />,
    ),
}
export const CardChoice: StoryObj = {
  render: () =>
    frame(<InputRequestCard request={req({ kind: 'choice', options })} onAnswer={noop} />),
}
export const CardMultiChoice: StoryObj = {
  render: () =>
    frame(
      <InputRequestCard
        request={req({ kind: 'multi_choice', options, allowFreeText: true })}
        onAnswer={noop}
      />,
    ),
}
export const CardText: StoryObj = {
  render: () => frame(<InputRequestCard request={req({ kind: 'text' })} onAnswer={noop} />),
}
export const CardForm: StoryObj = {
  render: () =>
    frame(<InputRequestCard request={req({ kind: 'form', options })} onAnswer={noop} />),
}
export const CardDenied: StoryObj = {
  render: () =>
    frame(
      <InputRequestCard
        request={req({})}
        onAnswer={noop}
        deniedReason="You need operate on this epic."
      />,
    ),
}
export const CardPendingWithError: StoryObj = {
  render: () =>
    frame(
      <InputRequestCard
        request={req({})}
        onAnswer={noop}
        pending
        error="The answer was not saved."
      />,
    ),
}
export const CardExpired: StoryObj = {
  render: () =>
    frame(
      <InputRequestCard request={req({ expiresAt: '2026-11-21T09:00:00Z' })} onAnswer={noop} />,
    ),
}
export const CardAnswered: StoryObj = {
  render: () =>
    frame(
      <InputRequestCard
        request={req({
          state: 'answered',
          answerText: 'Yes',
          answerNote: 'Go ahead.',
          answeredAt: '2026-11-21T09:30:00Z',
          answeredBy: 'matt@example.com',
          expiresAt: null,
        })}
        onAnswer={noop}
      />,
    ),
}

export const Panel: StoryObj = {
  render: () =>
    frame(
      <InputRequestsPanel {...buildInputRequestsPanelProps({ requests: panelRequests() }, 1)} />,
    ),
}
export const PanelLoading: StoryObj = {
  render: () =>
    frame(
      <InputRequestsPanel {...buildInputRequestsPanelProps({ requests: [], loading: true }, 1)} />,
    ),
}
export const PanelEmpty: StoryObj = {
  render: () =>
    frame(<InputRequestsPanel {...buildInputRequestsPanelProps({ requests: [] }, 1)} />),
}
export const PanelError: StoryObj = {
  render: () =>
    frame(
      <InputRequestsPanel
        {...buildInputRequestsPanelProps({ requests: [], error: 'HTTP 500' }, 1)}
      />,
    ),
}

function panelRequests() {
  const stage = buildInputRequestScope({ itemKey: null, stepHref: null }, 1)
  return [
    req({ scope: stage, title: 'Stage question' }, 1),
    req({}, 2),
    req(
      {
        state: 'answered',
        answerText: 'Yes',
        answeredAt: '2026-11-21T09:30:00Z',
        answeredBy: 'matt',
        expiresAt: null,
      },
      3,
    ),
  ]
}

export const Inbox: StoryObj = {
  render: () =>
    frame(<InputInbox {...buildInputInboxProps({ requests: [req({}, 1), req({}, 2)] }, 1)} />),
}
export const InboxEmpty: StoryObj = {
  render: () => frame(<InputInbox {...buildInputInboxProps({ requests: [] }, 1)} />),
}

export const History: StoryObj = {
  render: () =>
    frame(
      <InputHistoryList
        {...buildInputHistoryListProps(
          {
            inputs: [
              buildInputHistoryItem({}, 1),
              buildInputHistoryItem(
                { kind: 'message', valueText: null, text: 'Please retry.', requestHref: null },
                2,
              ),
            ],
            kinds: ['answers'],
            onOlder: noop,
          },
          1,
        )}
      />,
    ),
}
export const HistoryEmpty: StoryObj = {
  render: () => frame(<InputHistoryList {...buildInputHistoryListProps({ inputs: [] }, 1)} />),
}

export const WaitingOnYou: StoryObj = {
  render: () => frame(<WaitingOnYouPanel waiting={buildWaitingOnYou({}, 1)} />),
}
