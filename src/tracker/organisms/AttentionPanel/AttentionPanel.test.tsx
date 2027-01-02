import React from 'react'
import { screen } from '@testing-library/react'

import { AttentionPanel } from './AttentionPanel'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { buildAttentionItem } from '../../fixtures/groupA'

describe('AttentionPanel', () => {
  it('counts the signals and the ones stopping work, each linking to its step', async () => {
    buildAttentionItem.reset()
    const items = [
      buildAttentionItem(),
      buildAttentionItem({ code: 'stale_step', level: 'warning', href: null, message: 'stale' }),
      buildAttentionItem({ code: 'note', level: 'info', message: 'fyi' }),
    ]
    const { container } = renderTracker(<AttentionPanel items={items} className="x" />)
    expect(screen.getByText('3 signals · 1 stopping work')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Open step' })).toHaveLength(2)
    expect(screen.getAllByRole('link', { name: 'Open step' })[0]).toHaveAttribute(
      'href',
      '/steps/demo-1:1.1',
    )
    expect(container.querySelector('[data-code="stale_step"]')).toBeInTheDocument()
    expect(container.firstChild).toHaveClass('x')
    expect((await screen.findAllByText('blocked', {}, { timeout: 5000 }))[0]!.tagName).toBe(
      'STRONG',
    )
  })

  it('one warning: singular, nothing stopping work', () => {
    renderTracker(<AttentionPanel items={[buildAttentionItem({ level: 'warning' })]} />)
    expect(screen.getByText('1 signal')).toBeInTheDocument()
  })

  it('says so when nothing needs attention', () => {
    renderTracker(<AttentionPanel items={[]} />)
    expect(screen.getByText(/Nothing needs attention/)).toBeInTheDocument()
  })
})
