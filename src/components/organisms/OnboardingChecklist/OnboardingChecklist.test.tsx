import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { DesignSystemProvider } from '../../../provider'
import { OnboardingChecklist, type OnboardingChecklistItem } from './OnboardingChecklist'

const items: OnboardingChecklistItem[] = [
  { key: 'a', title: 'Step A', done: true, doneText: 'Done 1 Jan' },
  { key: 'b', title: 'Step B', done: false, hint: 'Do B', action: { label: 'Go B', to: '/b' } },
  { key: 'c', title: 'Step C', done: true },
  { key: 'd', title: 'Step D', done: false },
]

describe('OnboardingChecklist', () => {
  it('shows progress, done text, hints and the link of an open step', () => {
    render(<OnboardingChecklist items={items} />)
    expect(screen.getByText('2 of 4 steps complete')).toBeTruthy()
    expect(screen.getByText('Done 1 Jan')).toBeTruthy()
    expect(screen.getByText('Done')).toBeTruthy()
    expect(screen.getByText('Do B')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Go B' }).getAttribute('href')).toBe('/b')
    expect(document.querySelector('[data-milestone="a"]')?.getAttribute('data-reached')).toBe(
      'true',
    )
    expect(document.querySelector('[data-milestone="b"]')?.getAttribute('data-reached')).toBe(
      'false',
    )
  })

  it('renders links through the provider link component', () => {
    const Link = ({ to, children }: { to: string; children?: React.ReactNode }) => (
      <a data-custom href={`#${to}`}>
        {children}
      </a>
    )
    render(
      <DesignSystemProvider linkComponent={Link}>
        <OnboardingChecklist items={items} />
      </DesignSystemProvider>,
    )
    expect(document.querySelector('a[data-custom]')?.getAttribute('href')).toBe('#/b')
  })

  it('says it is complete, and hides when asked', () => {
    const all = items.map((i) => ({ ...i, done: true }))
    const { container, rerender } = render(<OnboardingChecklist items={all} />)
    expect(screen.getByText('You’re all set.')).toBeTruthy()
    rerender(<OnboardingChecklist items={all} hideWhenComplete />)
    expect(container.textContent).toBe('')
  })

  it('accepts an sx array and a className', () => {
    render(<OnboardingChecklist items={items} sx={[{ m: 1 }, { p: 1 }]} className="extra" />)
    expect(document.querySelector('[data-ui="onboarding-checklist"]')?.className).toContain('extra')
  })

  it('shows a skeleton while loading', () => {
    render(<OnboardingChecklist items={[]} status="loading" hideWhenComplete />)
    expect(screen.getByTestId('onboarding-checklist-loading')).toBeTruthy()
    expect(screen.queryByText(/steps complete/)).toBeNull()
  })

  it('shows 0 progress for no items', () => {
    render(<OnboardingChecklist items={[]} />)
    expect(screen.getByText('0 of 0 steps complete')).toBeTruthy()
  })

  it('shows a retry on error', () => {
    const onRetry = vi.fn()
    render(<OnboardingChecklist items={items} status="error" onRetry={onRetry} />)
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
    expect(screen.queryByText(/steps complete/)).toBeNull()
  })
})
