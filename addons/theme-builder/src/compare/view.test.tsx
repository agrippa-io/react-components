import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { afterClip, clampPercent, compareToolbarItems, percentAt, resolveCompare } from './helpers'
import { Compare } from './Compare'
import { createDraftDecorator } from '../apply/Decorator'
import { createApplier } from '../apply/apply'
import { createDraft, setValue } from '../draft'
import type { ChannelLike } from '../channel'

const Story = () => <p>story</p>

describe('compare helpers', () => {
  it('resolves, clamps and maps', () => {
    expect(resolveCompare('side')).toBe('side')
    expect(resolveCompare('slider')).toBe('slider')
    expect(resolveCompare('x')).toBe('off')
    expect(compareToolbarItems().map((i) => i.value)).toEqual(['off', 'side', 'slider'])
    expect(clampPercent(-5)).toBe(0)
    expect(clampPercent(140)).toBe(100)
    expect(clampPercent(NaN)).toBe(50)
    expect(percentAt(150, 100, 200)).toBe(25)
    expect(percentAt(150, 100, 0)).toBe(50)
    expect(afterClip(30)).toBe('inset(0 0 0 30%)')
  })
})

describe('Compare', () => {
  it('draws the story twice side by side', () => {
    render(
      <Compare mode="side" baseId="agrippa" draftId="agrippa" themeMode="light" Story={Story} />,
    )
    expect(screen.getAllByText('story')).toHaveLength(2)
    expect(screen.getByTestId('compare-before')).toBeTruthy()
    expect(screen.getByTestId('compare-after')).toBeTruthy()
  })

  it('moves the divider by pointer and keyboard', () => {
    render(
      <Compare mode="slider" baseId="agrippa" draftId="agrippa" themeMode="dark" Story={Story} />,
    )
    const divider = screen.getByTestId('compare-divider')
    expect(divider.getAttribute('aria-valuenow')).toBe('50')
    fireEvent.keyDown(divider, { key: 'ArrowRight' })
    expect(divider.getAttribute('aria-valuenow')).toBe('55')
    fireEvent.keyDown(divider, { key: 'ArrowLeft' })
    fireEvent.keyDown(divider, { key: 'ArrowLeft' })
    expect(divider.getAttribute('aria-valuenow')).toBe('45')
    fireEvent.keyDown(divider, { key: 'Enter' })
    expect(divider.getAttribute('aria-valuenow')).toBe('45')
    // jsdom boxes are 0 wide: a pointer resets to the middle, and must not throw
    fireEvent.pointerDown(divider, { clientX: 10, pointerId: 1 })
    const capture = vi.fn()
    divider.setPointerCapture = capture
    fireEvent.pointerDown(divider, { clientX: 10, pointerId: 1 })
    expect(capture).toHaveBeenCalled()
    fireEvent.pointerMove(divider, { clientX: 20, buttons: 1 })
    fireEvent.pointerUp(divider)
    fireEvent.pointerMove(divider, { clientX: 20 })
    expect(divider.getAttribute('aria-valuenow')).toBe('50')
  })
})

describe('draft decorator with compare', () => {
  const channel: ChannelLike = { emit: vi.fn(), on: vi.fn(), off: vi.fn() }
  const draft = setValue(
    createDraft({ id: 'cmp-draft', name: 'C', base: 'agrippa' }),
    'light',
    ['mui', 'palette', 'primary', 'main'],
    '#ff0000',
  )
  const state = { draft, selectedId: 'cmp-draft' }
  const applier = createApplier(channel)
  applier.apply(state)

  it('draws twice when the switch is on, once when it is off', () => {
    const deco = createDraftDecorator(applier, () => state)
    const { unmount } = render(deco(Story, { globals: { themeCompare: 'side' } } as never))
    expect(screen.getAllByText('story')).toHaveLength(2)
    unmount()
    const again = render(
      deco(Story, { globals: { themeCompare: 'slider', mode: 'dark' } } as never),
    )
    expect(screen.getByTestId('compare-divider')).toBeTruthy()
    again.unmount()
    render(deco(Story, { globals: { themeCompare: 'off' } } as never))
    expect(screen.getAllByText('story')).toHaveLength(1)
  })
})
