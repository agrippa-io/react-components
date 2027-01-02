import React from 'react'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import {
  buildDiffLine,
  buildResolvedCredentialRow,
  buildSessionComposerProps,
  buildSessionCredentialsPanelProps,
  buildSessionHeaderProps,
  buildSessionNode,
  buildSessionSummary,
  buildSessionTerminalProps,
  buildSessionTranscriptProps,
  buildSessionsPanelProps,
  buildTerminalNotice,
  buildTerminalRole,
  buildToolCall,
  buildWaitingMessage,
} from '../fixtures'
import { since } from '../format'
import { renderTracker } from '../molecules/shared/renderTracker'
import { SessionComposer } from './SessionComposer'
import { composerMode } from './SessionComposer/composerMode'
import { SessionCredentialsPanel } from './SessionCredentialsPanel'
import { SessionHeader } from './SessionHeader'
import { SessionsPanel } from './SessionsPanel'
import { SessionTerminalFrame, roleText } from './SessionTerminalFrame'
import { SessionTranscript } from './SessionTranscript'
import { ToolCallItem } from './ToolCallItem'

vi.mock('../../components/molecules/MarkdownView', () => ({
  MarkdownView: ({ source }: { source: string }) => <div data-testid="default-md">{source}</div>,
}))

const md = (t: string) => <p data-testid="md">{t}</p>

describe('SessionHeader', () => {
  it('shows the scope link, facts and coordinated sessions', () => {
    renderTracker(<SessionHeader {...buildSessionHeaderProps({}, 1)} />)
    expect(screen.getAllByRole('link', { name: 'Step 1.1' })[0]).toHaveAttribute(
      'href',
      '/steps/demo-1:1.1',
    )
    expect(screen.getByText(/\$1\.25 · 12 turns · 120k in \/ 8\.2k out · 90k cached/)).toBeTruthy()
    expect(screen.getByText('Coordinated by')).toBeTruthy()
    expect(screen.getByText('Coordinates')).toBeTruthy()
    expect(screen.getByRole('status')).toHaveTextContent('Live')
  })
  it('omits what it does not have and takes a live indicator', () => {
    const base = buildSessionHeaderProps({}, 1)
    renderTracker(
      <SessionHeader
        {...base}
        liveIndicator={<span>custom live</span>}
        session={{
          ...base.session,
          startedAt: null,
          cwd: null,
          parent: null,
          children: [],
          cachedTokensText: null,
        }}
      />,
    )
    expect(screen.getByText('not yet')).toBeTruthy()
    expect(screen.getByText('custom live')).toBeTruthy()
    expect(screen.queryByText('Coordinates')).toBeNull()
    expect(screen.queryByText('Directory')).toBeNull()
    expect(screen.queryByText(/cached/)).toBeNull()
  })
})

describe('SessionsPanel', () => {
  it('draws the tree with links, and the page scope without one', () => {
    const props = buildSessionsPanelProps({}, 1)
    renderTracker(<SessionsPanel {...props} now={Date.now()} />)
    expect(screen.getByLabelText('Session tree')).toBeTruthy()
    expect(screen.getAllByRole('link', { name: /Transcript of the/ }).length).toBe(3)
    expect(screen.getByText('2 running')).toBeTruthy()
  })
  it('names earlier attempts and a scope with no session', () => {
    const tree = buildSessionNode(
      { level: 'epic', name: 'Epic', href: null, current: null, earlier: ['failed', 'stopped'] },
      1,
    )
    renderTracker(<SessionsPanel tree={tree} />)
    expect(screen.getByText('2 earlier sessions: Failed, Stopped')).toBeTruthy()
    expect(screen.getByText('No session')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Epic' })).toBeNull()
  })
  it('says when loading, failed or empty', () => {
    const { rerender } = renderTracker(<SessionsPanel tree={null} loading />)
    expect(screen.getByText('loading…')).toBeTruthy()
    rerender(<SessionsPanel tree={null} error="boom" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load the sessions: boom')
    rerender(<SessionsPanel tree={null} />)
    expect(screen.getByText('No Claude session has worked here yet.')).toBeTruthy()
  })
  it('counts one turn without a plural', () => {
    const tree = buildSessionNode({ current: buildSessionSummary({ turns: 1 }, 1) }, 1)
    renderTracker(<SessionsPanel tree={tree} />)
    expect(screen.getByText('1 turn')).toBeTruthy()
  })
})

describe('ToolCallItem', () => {
  it('is collapsed with a result line, and opens on input and output', () => {
    renderTracker(<ToolCallItem call={buildToolCall({}, 1)} />)
    expect(screen.getByText('Ran 12 tests')).toBeTruthy()
    expect(screen.queryByLabelText('Input')).toBeNull()
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByLabelText('Input')).toHaveTextContent('npm test')
    expect(screen.getByLabelText('Output')).toHaveTextContent('12 passed')
  })
  it('opens a file edit on its diff, and shows nested entries', () => {
    const diff = [
      buildDiffLine({ op: '-', text: 'old' }, 1),
      buildDiffLine({ op: '+', text: 'new' }, 2),
    ]
    renderTracker(
      <ToolCallItem call={buildToolCall({ name: 'Edit', title: 'Update', arg: 'a.ts', diff }, 1)}>
        <span>inside</span>
      </ToolCallItem>,
    )
    expect(screen.getByRole('figure', { name: 'Changes to a.ts' })).toBeTruthy()
    expect(screen.getByText('inside')).toBeTruthy()
  })
  it('does not open a failed edit and shows its error output', () => {
    const call = buildToolCall(
      { result: { text: 'nope', isError: true }, diff: [buildDiffLine({}, 1)] },
      1,
    )
    renderTracker(<ToolCallItem call={call} />)
    expect(screen.queryByRole('figure')).toBeNull()
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByLabelText('Output')).toHaveTextContent('nope')
  })
  it('has no output before the result arrives', () => {
    renderTracker(<ToolCallItem call={buildToolCall({ result: null }, 1)} />)
    fireEvent.click(screen.getByRole('button'))
    expect(screen.queryByLabelText('Output')).toBeNull()
  })
})

describe('SessionTranscript', () => {
  it('renders every entry kind, with markdown through the slot', () => {
    renderTracker(<SessionTranscript {...buildSessionTranscriptProps({}, 1)} renderMarkdown={md} />)
    const log = screen.getByRole('log')
    for (const kind of ['user', 'assistant', 'tool', 'system', 'notice', 'result']) {
      expect(log.querySelector(`[data-kind="${kind}"]`)).not.toBeNull()
    }
    expect(screen.getAllByTestId('md').map((n) => n.textContent)).toEqual([
      'Running the tests.',
      'All tests pass.',
    ])
    fireEvent.click(screen.getByRole('button', { name: /Thinking/ }))
    expect(screen.getByText('Check the suite first.')).toBeTruthy()
  })
  it('shows an interrupted turn and an empty transcript', () => {
    const { rerender } = renderTracker(
      <SessionTranscript
        entries={[
          { kind: 'user', sequence: 1, at: '2026-01-01T00:00:00Z', text: 'x', interrupted: true },
        ]}
      />,
    )
    expect(screen.getByText('Interrupted by user')).toBeTruthy()
    rerender(<SessionTranscript entries={[]} />)
    expect(screen.getByText('No messages yet.')).toBeTruthy()
  })
  it('nests a subagent’s entries under its call and toggles follow', () => {
    const inner = {
      kind: 'notice' as const,
      sequence: 9,
      at: '2026-01-01T00:00:00Z',
      text: 'nested note',
    }
    const call = buildToolCall({ name: 'Agent', title: 'Agent', children: [inner] }, 1)
    renderTracker(
      <SessionTranscript
        entries={[{ kind: 'tool', sequence: 1, at: '2026-01-01T00:00:00Z', call }]}
      />,
    )
    fireEvent.click(screen.getAllByRole('button')[0] as HTMLElement)
    expect(screen.getByText(/nested note/)).toBeTruthy()
    const follow = screen.getByRole('checkbox', { name: 'Follow new messages' })
    fireEvent.click(follow)
    expect(follow).not.toBeChecked()
  })
})

describe('composerMode', () => {
  it('says what each state offers', () => {
    expect(composerMode('running')).toMatchObject({ busy: true, disabled: null })
    expect(composerMode('idle').busy).toBe(false)
    expect(composerMode('done').disabled).toMatch(/ended/)
    expect(composerMode('paused').hint).toMatch(/paused/)
    expect(composerMode('attached').hint).toMatch(/attached/)
    expect(composerMode('starting').hint).toMatch(/starting/)
  })
})

describe('SessionComposer', () => {
  it('sends, clears the box once sent, and sends with ⌘+Enter', async () => {
    const onSend = vi.fn().mockResolvedValue(undefined)
    renderTracker(<SessionComposer {...buildSessionComposerProps({ onSend }, 1)} />)
    const box = screen.getByLabelText('Message the session')
    const send = screen.getByRole('button', { name: 'Send' })
    expect(send).toBeDisabled()
    fireEvent.change(box, { target: { value: '  hello ' } })
    fireEvent.click(send)
    expect(onSend).toHaveBeenCalledWith('hello', false)
    await waitFor(() => expect(box).toHaveValue(''))
    fireEvent.change(box, { target: { value: 'again' } })
    fireEvent.keyDown(box, { key: 'Enter', metaKey: true })
    expect(onSend).toHaveBeenLastCalledWith('again', false)
  })
  it('keeps the text when the send fails, and offers Interrupt and send while busy', async () => {
    const onSend = vi.fn().mockRejectedValue(new Error('no'))
    renderTracker(
      <SessionComposer {...buildSessionComposerProps({ state: 'running', onSend }, 1)} />,
    )
    const box = screen.getByLabelText('Message the session')
    fireEvent.change(box, { target: { value: 'now' } })
    fireEvent.click(screen.getByRole('button', { name: 'Interrupt and send' }))
    expect(onSend).toHaveBeenCalledWith('now', true)
    await Promise.resolve()
    expect(box).toHaveValue('now')
    expect(screen.getByRole('button', { name: 'Queue' })).toBeTruthy()
  })
  it('lists what waits, oldest first, and shows an error that can be dismissed', () => {
    const onDismissError = vi.fn()
    const waiting = [
      buildWaitingMessage({ at: '2026-01-02T00:00:00Z', text: 'second' }, 2),
      buildWaitingMessage({ at: '2026-01-01T00:00:00Z', text: 'first' }, 1),
    ]
    renderTracker(
      <SessionComposer
        {...buildSessionComposerProps({ waiting, error: 'denied', onDismissError }, 1)}
      />,
    )
    const items = screen.getAllByRole('listitem').map((n) => n.textContent)
    expect(items[0]).toContain('first')
    expect(items[1]).toContain('second')
    expect(screen.getByRole('alert')).toHaveTextContent('Not sent: denied')
    fireEvent.click(screen.getByRole('button', { name: /close/i }))
    expect(onDismissError).toHaveBeenCalled()
  })
  it('turns everything off with a reason, or when the session ended', () => {
    const { rerender } = renderTracker(
      <SessionComposer {...buildSessionComposerProps({ deniedReason: 'No access' }, 1)} />,
    )
    expect(screen.getByLabelText('Message the session')).toBeDisabled()
    expect(screen.getByText('No access')).toBeTruthy()
    rerender(<SessionComposer {...buildSessionComposerProps({ state: 'done' }, 1)} />)
    expect(screen.getByLabelText('Message the session')).toBeDisabled()
  })
})

describe('SessionCredentialsPanel', () => {
  it('lists the providers for the picked epic and changes epic', () => {
    const onEpicChange = vi.fn()
    renderTracker(
      <SessionCredentialsPanel
        {...buildSessionCredentialsPanelProps({ onEpicChange, epics: ['a', 'b'], epic: 'a' }, 1)}
        rows={[
          buildResolvedCredentialRow(
            {
              name: 'Anthropic',
              requested: false,
              sourceText: 'your own',
              connectionText: 'key ending 1234',
            },
            1,
          ),
        ]}
      />,
    )
    expect(screen.getByLabelText('Anthropic')).toBeTruthy()
    expect(screen.getByTestId('requested')).toHaveTextContent('no')
    expect(screen.getByTestId('source')).toHaveTextContent('your own')
    expect(screen.getByText('key ending 1234')).toBeTruthy()
    fireEvent.mouseDown(screen.getByRole('combobox'))
    fireEvent.click(screen.getByRole('option', { name: 'b' }))
    expect(onEpicChange).toHaveBeenCalledWith('b')
  })
  it('says when there is no epic, loading or an error', () => {
    const { rerender } = renderTracker(
      <SessionCredentialsPanel epics={[]} epic={null} onEpicChange={vi.fn()} loading />,
    )
    expect(screen.getByText('You have no epics to start sessions in.')).toBeTruthy()
    expect(screen.getByLabelText('Loading which credentials apply')).toBeTruthy()
    rerender(<SessionCredentialsPanel epics={[]} epic={null} onEpicChange={vi.fn()} error="bad" />)
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not work out which credentials apply: bad',
    )
  })
})

describe('roleText', () => {
  it('says who holds the keyboard', () => {
    expect(roleText({ role: 'writer', viewers: 1, writerActor: null })).toBe('You have control')
    expect(roleText({ role: 'writer', viewers: 3, writerActor: null })).toBe(
      'You have control · 2 other viewers',
    )
    expect(roleText({ role: 'reader', viewers: 2, writerActor: 'sam' })).toBe(
      'Watching read-only: sam has control · 1 other viewer',
    )
    expect(roleText({ role: 'reader', viewers: 1, writerActor: null })).toBe(
      'Watching read-only: nobody has control',
    )
  })
})

describe('SessionTerminalFrame', () => {
  it('opens, and shows the hint and the surface', () => {
    const onOpen = vi.fn()
    renderTracker(
      <SessionTerminalFrame
        {...buildSessionTerminalProps({ onOpen, surface: <div data-testid="surface" /> }, 1)}
      />,
    )
    expect(screen.getByTestId('surface')).toBeTruthy()
    expect(screen.getByText(/interactive Claude Code TUI/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Open terminal' }))
    expect(onOpen).toHaveBeenCalled()
  })
  it('switches mode while detached and is locked while attached', () => {
    const onModeChange = vi.fn()
    const { rerender } = renderTracker(
      <SessionTerminalFrame {...buildSessionTerminalProps({ onModeChange }, 1)} />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Shell' }))
    expect(onModeChange).toHaveBeenCalledWith('shell')
    rerender(
      <SessionTerminalFrame
        {...buildSessionTerminalProps({ status: 'connecting', onModeChange }, 1)}
      />,
    )
    expect(screen.getByText('Connecting…')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Shell' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Detach' })).toBeTruthy()
  })
  it('lets a reader take control and reconnect, and says why it cannot open', () => {
    const onTakeControl = vi.fn()
    renderTracker(
      <SessionTerminalFrame
        {...buildSessionTerminalProps(
          {
            status: 'closed',
            unavailableReason: 'No Claude session yet',
            role: buildTerminalRole({ role: 'reader', writerActor: 'sam', viewers: 2 }, 1),
            onTakeControl,
          },
          1,
        )}
      />,
    )
    expect(screen.getByRole('button', { name: 'Reconnect' })).toBeDisabled()
    expect(screen.getByText('No Claude session yet')).toBeTruthy()
    expect(screen.getByRole('status')).toHaveTextContent('Watching read-only: sam has control')
    fireEvent.click(screen.getByRole('button', { name: 'Take control' }))
    expect(onTakeControl).toHaveBeenCalled()
  })
  it('shows a dismissible notice and the step-up dialog', () => {
    const onDismissNotice = vi.fn()
    const onStepUpSignIn = vi.fn()
    renderTracker(
      <SessionTerminalFrame
        {...buildSessionTerminalProps(
          {
            notice: buildTerminalNotice({ severity: 'error', text: 'relay down' }, 1),
            onDismissNotice,
            stepUp: { again: false },
            onStepUpSignIn,
          },
          1,
        )}
      />,
    )
    expect(screen.getByText('relay down')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /close/i, hidden: true }))
    expect(onDismissNotice).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    expect(onStepUpSignIn).toHaveBeenCalled()
  })
})

describe('coverage of the small branches', () => {
  it('since reads minutes, hours and days', () => {
    const now = Date.parse('2026-01-10T00:00:00Z')
    expect(since('2026-01-09T23:55:00Z', now)).toBe('5m ago')
    expect(since('2026-01-09T20:00:00Z', now)).toBe('4h ago')
    expect(since('2026-01-05T00:00:00Z', now)).toBe('5d ago')
  })
  it('the header shows a state reason and an end time', () => {
    const base = buildSessionHeaderProps({}, 1)
    renderTracker(
      <SessionHeader
        {...base}
        session={{
          ...base.session,
          stateReason: 'lost the runner',
          endedAt: '2026-01-01T00:00:00Z',
        }}
      />,
    )
    expect(screen.getByText('lost the runner')).toBeTruthy()
    expect(screen.getByText('Ended')).toBeTruthy()
  })
  it('the sessions panel shows a state reason', () => {
    const tree = buildSessionNode(
      { current: buildSessionSummary({ stateReason: 'waiting for CI' }, 1) },
      1,
    )
    renderTracker(<SessionsPanel tree={tree} />)
    expect(screen.getByText('waiting for CI')).toBeTruthy()
  })
  it('the transcript uses the library markdown by default, shows a failed result and scrolls', () => {
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    const at = '2026-01-01T00:00:00Z'
    renderTracker(
      <SessionTranscript
        entries={[
          { kind: 'assistant', sequence: 1, at, text: 'hello', thinking: [] },
          { kind: 'result', sequence: 2, at, ok: false, label: 'Failed', text: '' },
        ]}
      />,
    )
    expect(screen.getByTestId('default-md')).toHaveTextContent('hello')
    expect(scroll).toHaveBeenCalled()
  })
  it('a diff shows unchanged lines, and a call without an argument names the tool', () => {
    const diff = [buildDiffLine({ op: ' ', text: 'same' }, 1)]
    renderTracker(
      <ToolCallItem call={buildToolCall({ name: 'Write', title: 'Write', arg: '', diff }, 1)} />,
    )
    expect(screen.getByRole('figure', { name: 'Changes to Write' })).toBeTruthy()
  })
  it('the composer ignores other keys and a send that is not ready', () => {
    const onSend = vi.fn().mockResolvedValue(undefined)
    renderTracker(<SessionComposer {...buildSessionComposerProps({ onSend }, 1)} />)
    const box = screen.getByLabelText('Message the session')
    fireEvent.keyDown(box, { key: 'a' })
    fireEvent.keyDown(box, { key: 'Enter', ctrlKey: true })
    expect(onSend).not.toHaveBeenCalled()
  })
  it('the credentials panel says a provider is asked for', () => {
    renderTracker(
      <SessionCredentialsPanel
        epics={['a']}
        epic="a"
        onEpicChange={vi.fn()}
        rows={[buildResolvedCredentialRow({ requested: true }, 1)]}
      />,
    )
    expect(screen.getByTestId('requested')).toHaveTextContent('yes')
  })
  it('falls back when the model is not known, and counts one earlier session', () => {
    const base = buildSessionHeaderProps({}, 1)
    const { unmount } = renderTracker(
      <SessionHeader {...base} session={{ ...base.session, model: null }} />,
    )
    expect(screen.getByText('default')).toBeTruthy()
    unmount()
    const tree = buildSessionNode(
      { current: buildSessionSummary({ model: null }, 1), earlier: ['failed'] },
      1,
    )
    renderTracker(<SessionsPanel tree={tree} />)
    expect(screen.getByLabelText('Model not known')).toBeTruthy()
    expect(screen.getByText('1 earlier session: Failed')).toBeTruthy()
  })
})
