import React from 'react'
import { act, fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { DesignSystemProvider } from '../../provider/DesignSystemProvider'
import {
  buildInputHistoryItem,
  buildInputHistoryListProps,
  buildInputOption,
  buildInputRequest,
  buildInputRequestScope,
  buildWaitingOnYou,
} from '../fixtures'
import { renderThemed } from '../molecules/renderThemed'
import { InputHistoryList } from './InputHistoryList'
import { InputInbox } from './InputInbox'
import { InputRequestCard } from './InputRequestCard'
import { InputRequestsPanel } from './InputRequestsPanel'
import { WaitingOnYouPanel } from './WaitingOnYouPanel'

// The markdown renderers are lazy and have their own tests.
vi.mock('../../components/molecules/InlineMarkdown', () => ({
  InlineMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}))
vi.mock('../../components/molecules/MarkdownBlock', () => ({
  MarkdownBlock: ({ source }: { source: string }) => <div>{source}</div>,
}))

const NOW = Date.parse('2026-11-21T10:00:00Z')
const req = (over: Parameters<typeof buildInputRequest>[0] = {}, i = 1) =>
  buildInputRequest({ expiresAt: null, ...over }, i)
const clocked = (ui: React.ReactElement) =>
  renderThemed(<DesignSystemProvider now={() => new Date(NOW)}>{ui}</DesignSystemProvider>)

describe('InputRequestCard', () => {
  it('answers a confirm with a click and sends a typed note', () => {
    const onAnswer = vi.fn()
    clocked(<InputRequestCard request={req({ allowFreeText: true })} onAnswer={onAnswer} />)
    fireEvent.change(screen.getByLabelText('Note (optional)'), { target: { value: ' go ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Yes' }))
    expect(onAnswer).toHaveBeenCalledWith({ answer: true, note: 'go' })
    expect(screen.getByTestId('recommendation').textContent).toContain('Yes')
  })

  it('links the scope and the asking session through the host link', () => {
    clocked(<InputRequestCard request={req()} onAnswer={vi.fn()} />)
    const scope = within(screen.getByRole('navigation', { name: 'Scope' }))
    expect(scope.getByRole('link', { name: 'demo-1' }).getAttribute('href')).toBe('/epics/demo-1')
    expect(scope.getByRole('link', { name: 'Stage 01' }).getAttribute('href')).toBe(
      '/stages/demo-1:01',
    )
    expect(scope.getByRole('link', { name: 'Step 1.1' }).getAttribute('href')).toBe(
      '/steps/demo-1:1.1',
    )
    expect(screen.getByTestId('asking-session').querySelector('a')?.getAttribute('href')).toMatch(
      /^\/sessions\//,
    )
  })

  it('approves with always-allow', () => {
    const onAnswer = vi.fn()
    clocked(<InputRequestCard request={req({ kind: 'approval' })} onAnswer={onAnswer} />)
    fireEvent.click(screen.getByRole('button', { name: 'Always allow' }))
    expect(onAnswer).toHaveBeenCalledWith({ answer: true, alwaysAllow: true })
  })

  it('sends the ticked options of a multi choice, and a text, with Send', () => {
    const onAnswer = vi.fn()
    const options = buildInputOption.list(2)
    const { unmount } = clocked(
      <InputRequestCard request={req({ kind: 'multi_choice', options })} onAnswer={onAnswer} />,
    )
    fireEvent.click(screen.getByRole('checkbox', { name: /Option 2/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(onAnswer).toHaveBeenCalledWith({ answer: ['option-2'] })
    unmount()
    clocked(<InputRequestCard request={req({ kind: 'text' })} onAnswer={onAnswer} />)
    expect((screen.getByRole('button', { name: 'Send' }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.change(screen.getByLabelText('Answer'), { target: { value: 'done' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(onAnswer).toHaveBeenLastCalledWith({ answer: 'done' })
  })

  it('sends a choice and fills a form', () => {
    const onAnswer = vi.fn()
    const options = buildInputOption.list(2)
    const { unmount } = clocked(
      <InputRequestCard request={req({ kind: 'choice', options })} onAnswer={onAnswer} />,
    )
    fireEvent.click(screen.getByRole('button', { name: /Option 2/ }))
    expect(onAnswer).toHaveBeenCalledWith({ answer: 'option-2' })
    unmount()
    clocked(<InputRequestCard request={req({ kind: 'form', options })} onAnswer={onAnswer} />)
    fireEvent.change(screen.getByLabelText('Option 1'), { target: { value: 'x' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(onAnswer).toHaveBeenLastCalledWith({ answer: { 'option-1': 'x' } })
  })

  it('counts down on the provider clock and closes the controls when it runs out', () => {
    vi.useFakeTimers()
    try {
      let now = NOW
      renderThemed(
        <DesignSystemProvider now={() => new Date(now)}>
          <InputRequestCard
            request={req({ expiresAt: new Date(NOW + 3000).toISOString() })}
            onAnswer={vi.fn()}
          />
        </DesignSystemProvider>,
      )
      expect(screen.getByRole('timer').textContent).toBe('Expires in 3s')
      now = NOW + 3000
      act(() => {
        vi.advanceTimersByTime(1000)
      })
      expect(screen.getByRole('timer').textContent).toBe('Expired')
      expect((screen.getByRole('button', { name: 'Yes' }) as HTMLButtonElement).disabled).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it('takes the clock from the `now` prop when given', () => {
    clocked(
      <InputRequestCard
        request={req({ expiresAt: new Date(NOW + 61_000).toISOString() })}
        onAnswer={vi.fn()}
        now={NOW}
      />,
    )
    expect(screen.getByRole('timer').textContent).toBe('Expires in 1m 01s')
  })

  it('turns the controls off with a reason, and shows pending and errors', () => {
    clocked(
      <InputRequestCard
        request={req()}
        onAnswer={vi.fn()}
        deniedReason="No operate."
        error="Failed."
      />,
    )
    expect((screen.getByRole('button', { name: 'Yes' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByTestId('denied-note').textContent).toContain('No operate.')
    expect(screen.getByRole('alert').textContent).toContain('Failed.')
  })

  it('shows the pills for blocking, urgent and needs-a-person', () => {
    clocked(
      <InputRequestCard
        request={req({ urgency: 'high', requiresPersonLabel: 'Spending' })}
        onAnswer={vi.fn()}
      />,
    )
    expect(screen.getByText('Blocking')).toBeTruthy()
    expect(screen.getByText('Urgent')).toBeTruthy()
    expect(screen.getByText('Needs a person: Spending')).toBeTruthy()
  })

  it('shows a closed request with its answer, who and when, and no controls', () => {
    clocked(
      <InputRequestCard
        request={req({
          state: 'answered',
          answerText: 'Yes',
          answerNote: 'Fine',
          answeredAt: '2026-11-21T09:30:00Z',
          answeredBy: 'matt',
        })}
        onAnswer={vi.fn()}
      />,
    )
    expect(screen.getByTestId('answer').textContent).toBe('Yes')
    expect(screen.getByText('Fine')).toBeTruthy()
    expect(screen.getByText(/Answered by matt/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Yes' })).toBeNull()
  })
})

describe('InputRequestsPanel', () => {
  const stage = buildInputRequestScope({ itemKey: null, stepHref: null }, 1)

  it('says nothing is waiting when there are no open requests', () => {
    clocked(<InputRequestsPanel requests={[]} level="epic" onAnswer={vi.fn()} />)
    expect(screen.getByText('Nothing is waiting on you here.')).toBeTruthy()
    expect(screen.getByText('0 open')).toBeTruthy()
  })

  it('groups by scope, heads the groups, counts blocking and answers with the request id', () => {
    const onAnswer = vi.fn()
    clocked(
      <InputRequestsPanel
        level="epic"
        onAnswer={onAnswer}
        requests={[req({ scope: stage, title: 'Stage q' }, 1), req({ title: 'Step q' }, 2)]}
        deniedFor={(r) => (r.title === 'Stage q' ? 'Nope' : null)}
      />,
    )
    expect(
      screen.getByText(
        '1 open · 1 blocking'.replace('1 open', '2 open').replace('1 blocking', '2 blocking'),
      ),
    ).toBeTruthy()
    expect(
      within(screen.getByRole('heading', { level: 4, name: /Stage 01/ }))
        .getByRole('link')
        .getAttribute('href'),
    ).toBe('/stages/demo-1:01')
    const stepGroup = screen.getByRole('listitem', { name: 'Step 1.1' })
    expect(within(stepGroup).getByRole('heading', { level: 4 }).textContent).toContain('Step 1.1')
    fireEvent.click(within(stepGroup).getByRole('button', { name: 'Yes' }))
    expect(onAnswer).toHaveBeenCalledWith(req({}, 2).id, { answer: true })
    expect(screen.getAllByTestId('denied-note')).toHaveLength(1)
  })

  it('heads the page\'s own group "On this epic" only when there are several groups', () => {
    clocked(
      <InputRequestsPanel
        level="epic"
        onAnswer={vi.fn()}
        requests={[
          req({ scope: buildInputRequestScope({ sliceKey: null, itemKey: null }, 1) }, 1),
          req({}, 2),
        ]}
      />,
    )
    expect(screen.getByText('On this epic')).toBeTruthy()
  })

  it('keeps closed requests behind a toggle, open when highlightId names one', () => {
    const closed = req({ state: 'answered', answerText: 'Yes' }, 2)
    const { unmount } = clocked(
      <InputRequestsPanel level="step" onAnswer={vi.fn()} requests={[req({}, 1), closed]} />,
    )
    expect(screen.queryByRole('list', { name: 'Closed input requests' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Show 1 closed' }))
    expect(screen.getByRole('list', { name: 'Closed input requests' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Hide 1 closed' }))
    expect(screen.queryByRole('list', { name: 'Closed input requests' })).toBeNull()
    unmount()
    clocked(
      <InputRequestsPanel
        level="step"
        onAnswer={vi.fn()}
        requests={[req({}, 1), closed]}
        highlightId={closed.id}
      />,
    )
    expect(screen.getByRole('list', { name: 'Closed input requests' })).toBeTruthy()
    expect(document.getElementById(`input-request-${closed.id}`)).not.toBeNull()
  })

  it('shows loading and errors', () => {
    const { unmount } = clocked(
      <InputRequestsPanel level="epic" onAnswer={vi.fn()} requests={[]} loading />,
    )
    expect(screen.getByText('loading…')).toBeTruthy()
    expect(screen.queryByText('Nothing is waiting on you here.')).toBeNull()
    unmount()
    clocked(
      <InputRequestsPanel
        level="epic"
        onAnswer={vi.fn()}
        requests={[]}
        error="HTTP 500"
        title="Inputs"
      />,
    )
    expect(screen.getByRole('alert').textContent).toContain('HTTP 500')
    expect(screen.getByText('Inputs')).toBeTruthy()
  })
})

describe('InputInbox', () => {
  const at = (epicKey: string, i: number, over: Parameters<typeof buildInputRequest>[0] = {}) =>
    req(
      { scope: buildInputRequestScope({ epicKey, epicHref: `/epics/${epicKey}` }, 1), ...over },
      i,
    )

  it('has one section per epic with its open count, and leaves closed requests out', () => {
    clocked(
      <InputInbox
        onAnswer={vi.fn()}
        requests={[at('b', 1), at('a', 2, { blocking: false }), at('a', 3, { state: 'answered' })]}
      />,
    )
    expect(screen.getByText('2 open · 1 blocking across 2 epics')).toBeTruthy()
    const epics = within(
      screen.getByRole('list', { name: 'Epics with open input requests' }),
    ).getAllByRole('listitem', { name: /^(a|b)$/ })
    expect(epics.map((e) => e.getAttribute('aria-label'))).toEqual(['b', 'a'])
    expect(
      within(screen.getByRole('heading', { level: 2, name: 'b' }))
        .getByRole('link')
        .getAttribute('href'),
    ).toBe('/epics/b')
    expect(screen.getAllByTestId('open-inputs-badge').map((b) => b.getAttribute('title'))).toEqual([
      '1 open input request, 1 blocking',
      '1 open input request',
    ])
  })

  it('says so when empty, loading or failed', () => {
    const { unmount } = clocked(<InputInbox onAnswer={vi.fn()} requests={[]} />)
    expect(screen.getByText(/Nothing is waiting on you/)).toBeTruthy()
    unmount()
    const l = clocked(<InputInbox onAnswer={vi.fn()} requests={[]} loading />)
    expect(screen.getByText('Loading the input requests…')).toBeTruthy()
    l.unmount()
    clocked(<InputInbox onAnswer={vi.fn()} requests={[]} error="HTTP 500" />)
    expect(screen.getByRole('alert').textContent).toContain('HTTP 500')
  })
})

describe('InputHistoryList', () => {
  const props = buildInputHistoryListProps({}, 1)

  it('lists entries with kind, value and links, leaving out the link to this page', () => {
    renderThemed(
      <InputHistoryList
        {...props}
        hereHref="/steps/demo-1:1.1"
        inputs={[buildInputHistoryItem({ text: 'hi' }, 1)]}
      />,
    )
    const entry = screen.getByRole('listitem')
    expect(entry.getAttribute('data-kind')).toBe('answer')
    expect(within(entry).getByText('Yes')).toBeTruthy()
    expect(within(entry).getByText('hi')).toBeTruthy()
    expect(within(entry).queryByRole('link', { name: 'Step 1.1' })).toBeNull()
    expect(within(entry).getByRole('link', { name: 'request' }).getAttribute('href')).toBe(
      '/steps/demo-1:1.1#input-1',
    )
    expect(within(entry).getByRole('link', { name: /^session/ })).toBeTruthy()
  })

  it('links the scope when it is elsewhere', () => {
    renderThemed(
      <InputHistoryList
        {...props}
        hereHref="/epics/demo-1"
        inputs={[buildInputHistoryItem({}, 1)]}
      />,
    )
    expect(screen.getByRole('link', { name: 'Step 1.1' }).getAttribute('href')).toBe(
      '/steps/demo-1:1.1',
    )
  })

  it('toggles kind chips and clears the filters', () => {
    const onKindsChange = vi.fn()
    const onSessionChange = vi.fn()
    renderThemed(
      <InputHistoryList
        {...props}
        inputs={[]}
        kinds={['answers']}
        session="s"
        onKindsChange={onKindsChange}
        onSessionChange={onSessionChange}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Messages' }))
    expect(onKindsChange).toHaveBeenLastCalledWith(['answers', 'messages'])
    fireEvent.click(screen.getByRole('button', { name: 'Answers' }))
    expect(onKindsChange).toHaveBeenLastCalledWith([])
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(onSessionChange).toHaveBeenCalledWith(undefined)
    expect(screen.getByText('Nothing matches these filters.')).toBeTruthy()
  })

  it('pages, and says when nothing was sent', () => {
    const onNewer = vi.fn()
    const onOlder = vi.fn()
    const { unmount } = renderThemed(<InputHistoryList {...props} inputs={[]} />)
    expect(screen.getByText('Nothing answered or sent here yet.')).toBeTruthy()
    unmount()
    renderThemed(
      <InputHistoryList {...props} inputs={[buildInputHistoryItem({}, 1)]} onOlder={onOlder} />,
    )
    expect(screen.getByText('1+ shown')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Newer' }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Older' }))
    expect(onOlder).toHaveBeenCalled()
    expect(onNewer).not.toHaveBeenCalled()
  })

  it('shows an error', () => {
    renderThemed(<InputHistoryList {...props} inputs={[]} error="HTTP 500" />)
    expect(screen.getByRole('alert').textContent).toContain('HTTP 500')
  })
})

describe('WaitingOnYouPanel', () => {
  it('renders nothing when none is ready', () => {
    const { container } = renderThemed(<WaitingOnYouPanel waiting={{ ready: 0, epics: [] }} />)
    expect(container.textContent).toBe('')
  })

  it('lists the epics with ready user actions, each linking where the app says', () => {
    renderThemed(<WaitingOnYouPanel waiting={buildWaitingOnYou({}, 1)} />)
    expect(screen.getByText('3 user actions ready across 2 epics')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Epic 1' }).getAttribute('href')).toBe('/epics/epic-1')
    expect(screen.getByText('2 user actions ready')).toBeTruthy()
  })
})

describe('edge cases', () => {
  it('answers No and Deny, and starts the emphasis on a false default', () => {
    const onAnswer = vi.fn()
    const { unmount } = clocked(
      <InputRequestCard request={req({ defaultValue: false })} onAnswer={onAnswer} />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'No' }))
    expect(onAnswer).toHaveBeenLastCalledWith({ answer: false })
    unmount()
    clocked(<InputRequestCard request={req({ kind: 'approval' })} onAnswer={onAnswer} />)
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }))
    expect(onAnswer).toHaveBeenLastCalledWith({ answer: true })
    fireEvent.click(screen.getByRole('button', { name: 'Deny' }))
    expect(onAnswer).toHaveBeenLastCalledWith({ answer: false })
  })

  it('falls back when the session has no link, and for a cancelled request with no answerer', () => {
    const { unmount } = clocked(
      <InputRequestCard request={req({ sessionHref: null })} onAnswer={vi.fn()} />,
    )
    expect(screen.getByTestId('asking-session').querySelector('a')?.getAttribute('href')).toBe('#')
    unmount()
    clocked(
      <InputRequestCard
        request={req({ state: 'cancelled', answeredAt: '2026-11-21T09:30:00Z' })}
        onAnswer={vi.fn()}
      />,
    )
    expect(screen.queryByTestId('answer')).toBeNull()
    expect(screen.getByText(/Cancelled · /)).toBeTruthy()
  })

  it("heads stage and step groups even without links, passes errors, and shows a stage page's own group", () => {
    const noLinks = buildInputRequestScope({ stageHref: null, stepHref: null }, 1)
    const stageOnly = buildInputRequestScope({ itemKey: null, stepHref: null, stageHref: null }, 1)
    clocked(
      <InputRequestsPanel
        level="stage"
        onAnswer={vi.fn()}
        errors={{ [req({}, 1).id]: 'Boom' }}
        requests={[req({ scope: noLinks }, 1), req({ scope: stageOnly }, 2)]}
      />,
    )
    expect(screen.getByText('On this stage')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Step 1.1' }).getAttribute('href')).toBe('#')
    expect(screen.getByRole('alert').textContent).toContain('Boom')
  })

  it('says "1 epic" for one epic with nothing blocking', () => {
    clocked(<InputInbox onAnswer={vi.fn()} requests={[req({ blocking: false })]} />)
    expect(screen.getByText('1 open across 1 epic')).toBeTruthy()
  })

  it('history: entries with no links, a session without a link, and the session picker', () => {
    const onSessionChange = vi.fn()
    const props = buildInputHistoryListProps({}, 1)
    renderThemed(
      <InputHistoryList
        {...props}
        onSessionChange={onSessionChange}
        sessions={['abcdefghijkl']}
        inputs={[
          buildInputHistoryItem(
            { scope: null, requestHref: null, sessionId: null, sessionHref: null },
            1,
          ),
          buildInputHistoryItem({ scope: null, requestHref: null, sessionHref: null }, 2),
        ]}
      />,
    )
    expect(screen.getAllByRole('listitem')[1]!.querySelector('a')?.getAttribute('href')).toBe('#')
    expect(screen.getAllByRole('listitem')[0]!.querySelector('a')).toBeNull()
    fireEvent.mouseDown(screen.getByRole('combobox'))
    fireEvent.click(screen.getByRole('option', { name: 'abcdefgh' }))
    expect(onSessionChange).toHaveBeenCalledWith('abcdefghijkl')
  })

  it('history: choosing all sessions clears the session', () => {
    const onSessionChange = vi.fn()
    renderThemed(
      <InputHistoryList
        {...buildInputHistoryListProps({}, 1)}
        session="abcdefghijkl"
        sessions={['abcdefghijkl']}
        onSessionChange={onSessionChange}
      />,
    )
    fireEvent.mouseDown(screen.getByRole('combobox'))
    fireEvent.click(screen.getByRole('option', { name: 'All sessions' }))
    expect(onSessionChange).toHaveBeenLastCalledWith(undefined)
  })

  it('history: shows loading in the header', () => {
    renderThemed(<InputHistoryList {...buildInputHistoryListProps({}, 1)} inputs={[]} loading />)
    expect(screen.getByText('loading…')).toBeTruthy()
  })
})

describe('ContextBlock', () => {
  it('splits paragraphs and bullet lists', async () => {
    const { contextBlocks } = await import('./InputRequestCard/ContextBlock')
    expect(contextBlocks('one\ntwo\n\n- a\n- b\n\n\n')).toEqual([
      { kind: 'p', text: 'one two' },
      { kind: 'ul', items: ['a', 'b'] },
    ])
  })

  it('renders paragraphs and list items, and nothing for no text', async () => {
    const { ContextBlock } = await import('./InputRequestCard/ContextBlock')
    const { container } = renderThemed(<ContextBlock text={'Intro\n\n- first\n- second'} />)
    expect(screen.getByText('Intro')).toBeTruthy()
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['first', 'second'])
    const none = renderThemed(<ContextBlock text={null} />)
    expect(none.container.textContent).toBe('')
    expect(container).toBeTruthy()
  })
})
