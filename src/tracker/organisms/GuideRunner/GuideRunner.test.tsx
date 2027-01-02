import React from 'react'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import {
  buildGuide,
  buildGuideOption,
  buildGuideProgress,
  buildGuideRunnerProps,
  buildGuideSection,
  buildHandBackField,
} from '../../fixtures'
import { renderThemed } from '../../molecules/renderThemed'
import type { GuideModel, GuideRunnerProps, GuideSectionItem } from '../../types/groupC'
import { GuideRunner } from './GuideRunner'

// The markdown renderers are lazy and have their own tests: keep their late import out of these.
vi.mock('../../../components/molecules/InlineMarkdown', () => ({
  InlineMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}))

const npmToken = ['npm', '_', 'A1b2'.repeat(6)].join('')
const person = { kind: 'person' as const, label: 'matt@example.com' }

function setup(guide: Partial<GuideModel>, over: Partial<GuideRunnerProps> = {}) {
  const props = {
    ...buildGuideRunnerProps({ guide: buildGuide(guide, 1) }),
    onProgress: vi.fn(),
    onHandBack: vi.fn(),
    ...over,
  }
  return { props, ...renderThemed(<GuideRunner {...props} />) }
}
const sections = () =>
  within(screen.getByRole('list', { name: 'Guide sections' })).getAllByRole('listitem')
const section = (id: string) => sections().find((s) => s.getAttribute('data-section') === id)!
const toggle = (id: string) =>
  userEvent.click(section(id).querySelector<HTMLElement>('[aria-expanded]')!)
const sec = (over: Partial<GuideSectionItem>, i = 1) => buildGuideSection(over, i)

describe('GuideRunner', () => {
  it('shows the summary, the source line, the prerequisites and opens the first section not done', async () => {
    setup({
      sections: [
        sec({ progress: buildGuideProgress({ state: 'done', by: person }, 1) }, 1),
        sec({}, 2),
      ],
      progress: { done: 1, total: 2 },
    })
    expect(await screen.findByText(/Connect the/)).toBeTruthy()
    expect(
      screen.getByText('Runbook setup.md · Checked 2026-01-10 · Version 1 · 1 / 2 sections done'),
    ).toBeTruthy()
    expect(
      within(screen.getByRole('list', { name: 'Before you start' })).getByText(
        'A provider account',
      ),
    ).toBeTruthy()
    expect(section('section-1').querySelector('[aria-expanded="false"]')).toBeTruthy()
    expect(section('section-2').querySelector('[aria-expanded="true"]')).toBeTruthy()
    expect(section('section-1').textContent).toMatch(/by matt@example.com/)
  })

  it('ticks, unticks and skips a section', async () => {
    const { props } = setup({
      sections: [
        sec({ optional: true }, 1),
        sec({ progress: buildGuideProgress({ state: 'done', by: person }, 1) }, 2),
      ],
    })
    await userEvent.click(screen.getByRole('checkbox', { name: 'Done: Section 1' }))
    expect(props.onProgress).toHaveBeenLastCalledWith({ sectionId: 'section-1', state: 'done' })
    await userEvent.click(screen.getByRole('checkbox', { name: 'Done: Section 2' }))
    expect(props.onProgress).toHaveBeenLastCalledWith({ sectionId: 'section-2', state: 'todo' })
    await userEvent.click(screen.getByRole('button', { name: 'Skip' }))
    expect(props.onProgress).toHaveBeenLastCalledWith({ sectionId: 'section-1', state: 'skipped' })
    expect(screen.getByText('Optional')).toBeTruthy()
  })

  it('marks skipped and failed sections and links the walkthrough session that moved one', () => {
    setup({
      sections: [
        sec(
          {
            progress: buildGuideProgress(
              { state: 'skipped', by: { kind: 'session', href: '/sessions/s9' } },
              2,
            ),
          },
          1,
        ),
        sec({ progress: buildGuideProgress({ state: 'failed', by: person }, 1) }, 2),
      ],
    })
    expect(screen.getByText('Skipped')).toBeTruthy()
    expect(screen.getByText('Failed')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'walkthrough session' }).getAttribute('href')).toBe(
      '/sessions/s9',
    )
  })

  it('draws an action as a click path with an Open link, and a non-http url as text', () => {
    setup({
      sections: [
        sec({ kind: 'action', uiPath: ['Settings', 'Tokens'], url: 'https://example.com/x' }),
      ],
    })
    expect(
      within(screen.getByRole('navigation', { name: 'Where to click' })).getByText('Tokens'),
    ).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open ↗' }).getAttribute('href')).toBe(
      'https://example.com/x',
    )
  })

  it('draws a command with who runs it, and what to expect', () => {
    setup({
      sections: [
        sec({
          kind: 'command',
          shell: 'npm run check',
          runByUser: false,
          readOnly: true,
          secretInput: true,
          expect: 'exit 0',
        }),
      ],
    })
    expect(screen.getByText('A walkthrough session may run this (read-only)')).toBeTruthy()
    expect(screen.getByText(/nothing is pasted here/)).toBeTruthy()
    expect(screen.getByText('npm run check')).toBeTruthy()
    expect(screen.getByText('exit 0')).toBeTruthy()
  })

  it('says who runs a command that writes, and one the person runs', () => {
    const { unmount } = setup({
      sections: [sec({ kind: 'command', shell: 'x', runByUser: false })],
    })
    expect(screen.getByText('A walkthrough session runs this')).toBeTruthy()
    unmount()
    setup({ sections: [sec({ kind: 'command', shell: 'x', runByUser: true })] })
    expect(screen.getByText('You run this')).toBeTruthy()
  })

  it('draws a check with its expected status and the last result of a walkthrough', async () => {
    setup({
      sections: [
        sec({
          kind: 'check',
          probeText: 'curl -sS http://x',
          expect: 'up',
          expectStatus: 200,
          progress: buildGuideProgress(
            { state: 'done', by: { kind: 'session', href: '/sessions/s1' }, note: 'ok 200' },
            2,
          ),
        }),
        sec(
          {
            kind: 'check',
            probeText: 'true',
            expect: 'fine',
            progress: buildGuideProgress(
              { state: 'failed', by: { kind: 'session', href: '/sessions/s1' }, note: null },
              2,
            ),
          },
          2,
        ),
      ],
    })
    await toggle('section-1')
    expect(screen.getByText('up (HTTP 200)')).toBeTruthy()
    const results = screen.getAllByTestId('check-result')
    expect(results[0]!.textContent).toBe('Last result (passed): ok 200')
    expect(results[1]!.textContent).toBe('Last result (failed): no output recorded')
  })

  it('draws a decision with the recommendation marked and records the answer in the hand-back field', async () => {
    const { props } = setup({
      sections: [
        sec({
          kind: 'decision',
          question: 'Which?',
          field: 'choice',
          options: [
            buildGuideOption({}, 1),
            buildGuideOption({ recommended: false, description: undefined }, 2),
          ],
        }),
        sec({ kind: 'handBack' }, 2),
      ],
      handBack: [
        buildHandBackField(
          {
            name: 'choice',
            label: 'Choice',
            kind: 'choice',
            options: [{ value: 'option-1', label: 'One' }],
          },
          1,
        ),
      ],
    })
    expect(screen.getByText('Recommended')).toBeTruthy()
    await userEvent.click(screen.getByRole('radio', { name: /Option 1/ }))
    await toggle('section-2')
    expect(within(section('section-2')).getByRole('radio', { name: 'One' })).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Hand back and finish the step' }))
    expect(props.onHandBack).toHaveBeenCalledWith({ choice: 'option-1' })
  })

  it('lists a decision without a hand-back field as plain options', () => {
    setup({
      sections: [sec({ kind: 'decision', question: 'Which?', options: [buildGuideOption({}, 1)] })],
    })
    expect(screen.queryByRole('radio')).toBeNull()
    expect(screen.getByText('Option 1')).toBeTruthy()
  })

  it('keeps Troubleshooting collapsed until asked for', async () => {
    setup({ sections: [sec({ body: 'Main\n## Troubleshooting\nIf it fails' })] })
    expect(screen.queryByText('If it fails')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Troubleshooting' }))
    expect(screen.getByText('If it fails')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Troubleshooting' }))
    expect(screen.queryByText('If it fails')).toBeNull()
  })

  it('refuses a hand-back that is empty or token-shaped, and sends the checked values', async () => {
    const { props } = setup({
      sections: [sec({ kind: 'handBack' })],
      handBack: [buildHandBackField({ name: 'name', label: 'Name', kind: 'name' }, 1)],
    })
    await userEvent.click(screen.getByRole('button', { name: 'Hand back and finish the step' }))
    expect(screen.getByText('Name is required')).toBeTruthy()
    expect(screen.getByText('Not handed back: fix the fields marked above.')).toBeTruthy()
    expect(props.onHandBack).not.toHaveBeenCalled()
    await userEvent.type(screen.getByLabelText(/Name/), npmToken)
    expect(screen.queryByText('Name is required')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Hand back and finish the step' }))
    expect(screen.getByText(/looks like an npm token/)).toBeTruthy()
    await userEvent.clear(screen.getByLabelText(/Name/))
    await userEvent.type(screen.getByLabelText(/Name/), ' my-name ')
    await userEvent.click(screen.getByRole('button', { name: 'Hand back and finish the step' }))
    expect(props.onHandBack).toHaveBeenCalledWith({ name: 'my-name' })
  })

  it('shows the hand-back form under the guide when no section carries it, and its pending and error state', () => {
    setup(
      { sections: [sec({})], handBack: [buildHandBackField({}, 1)] },
      { handBack: { pending: true, error: 'It failed' } },
    )
    expect(screen.getByText('Hand back')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Handing back…' })).toBeTruthy()
    expect(screen.getByText('It failed')).toBeTruthy()
  })

  it('reads only when the step is closed, naming the result', () => {
    setup(
      { sections: [sec({ kind: 'handBack' })], handBack: [buildHandBackField({}, 1)] },
      { stepStatus: 'done', stepResult: 'Handed **back**' },
    )
    expect(screen.getByRole('alert').textContent).toBe('Step done: Handed **back**')
    expect((screen.getByRole('checkbox') as HTMLInputElement).disabled).toBe(true)
    expect(screen.queryByTestId('denied-note')).toBeNull()
  })

  it('says a closed step was left out, with no result', () => {
    setup({ sections: [sec({})] }, { stepStatus: 'left_out' })
    expect(screen.getByRole('alert').textContent).toBe('Step left out.')
  })

  it('reads only without access, saying why, and shows a save error', () => {
    setup(
      { sections: [sec({})] },
      { deniedReason: 'You cannot write here', progressError: 'Conflict' },
    )
    expect(screen.getByTestId('denied-note').textContent).toBe('You cannot write here')
    expect((screen.getByRole('checkbox') as HTMLInputElement).disabled).toBe(true)
    expect(screen.getByText('Not saved: Conflict. The tick was put back.')).toBeTruthy()
  })

  it('puts inline content at the top of its section and opens it', () => {
    setup(
      { sections: [sec({}, 1), sec({}, 2)] },
      { inline: { 'section-2': <span>an input card</span> } },
    )
    expect(within(section('section-2')).getByTestId('section-inline').textContent).toBe(
      'an input card',
    )
  })

  it('warns about a stale guide and says what an empty guide lacks', () => {
    const { unmount } = setup({
      state: 'stale',
      failureReason: 'the runbook changed',
      sections: [sec({})],
    })
    expect(screen.getByRole('status').textContent).toMatch(/out of date: the runbook changed/)
    unmount()
    const bare = setup({ state: 'stale', failureReason: null, sections: [sec({})] })
    expect(screen.getByRole('status').textContent).toMatch(/out of date\. Your progress/)
    bare.unmount()
    const again = setup({
      state: 'failed',
      failureReason: 'no runbook',
      sections: [],
      prerequisites: [],
      summary: '',
    })
    expect(screen.getByText('The guide failed: no runbook')).toBeTruthy()
    again.unmount()
    setup({ state: 'pending', sections: [], handBack: [] })
    expect(screen.getByText('The guide is waiting to be written.')).toBeTruthy()
  })

  it('leaves sparse sections bare, whatever their kind', () => {
    const ids = ['section-1', 'section-2', 'section-3', 'section-4', 'section-5', 'section-6']
    setup(
      {
        sections: [
          sec({ kind: 'action', uiPath: [], url: undefined, body: undefined }, 1),
          sec({ kind: 'command', shell: undefined, expect: undefined, secretInput: false }, 2),
          sec({ kind: 'check', probeText: undefined, expect: undefined }, 3),
          sec({ kind: 'check', expect: undefined, expectStatus: 200 }, 5),
          sec({ kind: 'action', url: '/relative' }, 6),
          sec({ kind: 'decision', question: undefined, options: undefined }, 4),
        ],
        handBack: [],
      },
      { inline: Object.fromEntries(ids.map((id) => [id, <span key={id}>open</span>])) },
    )
    expect(screen.getAllByText('open')).toHaveLength(6)
    expect(screen.getByText('/relative')).toBeTruthy()
  })

  it('draws the submit only under the last of several hand-back sections, and a choice field', async () => {
    const { props } = setup({
      sections: [
        sec({ kind: 'handBack', fields: ['a'] }, 1),
        sec({ kind: 'handBack', fields: ['b'] }, 2),
      ],
      handBack: [
        buildHandBackField(
          { name: 'a', label: 'A', kind: 'choice', options: [{ value: 'x', label: 'X' }] },
          1,
        ),
        buildHandBackField({ name: 'b', label: 'B', kind: 'choice' }, 2),
      ],
    })
    await toggle('section-2')
    expect(screen.getAllByRole('button', { name: 'Hand back and finish the step' })).toHaveLength(1)
    await userEvent.click(screen.getByRole('radio', { name: 'X' }))
    await userEvent.click(screen.getByRole('button', { name: 'Hand back and finish the step' }))
    expect(screen.getByText('B is required')).toBeTruthy()
    expect(props.onHandBack).not.toHaveBeenCalled()
  })
})
