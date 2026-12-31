import React from 'react'
import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'

import { Mermaid } from './Mermaid'

const renderMock = vi.fn()
vi.mock('mermaid', () => ({
  default: { initialize: vi.fn(), render: (...a: unknown[]) => renderMock(...a) },
}))

describe('Mermaid', () => {
  it('shows the svg and the caption', async () => {
    renderMock.mockResolvedValueOnce({ svg: '<svg data-testid="s"></svg>' })
    render(<Mermaid chart="graph TD; A-->B" caption="Flow" />)
    expect(await screen.findByTestId('s')).toBeTruthy()
    expect(screen.getByText('Flow')).toBeTruthy()
  })

  it('shows the error when the diagram is invalid', async () => {
    renderMock.mockRejectedValueOnce(new Error('bad syntax'))
    render(<Mermaid chart="nope" />)
    expect(await screen.findByRole('alert')).toHaveTextContent('bad syntax')
  })

  it('shows a non-Error rejection as text', async () => {
    renderMock.mockRejectedValueOnce('boom')
    render(<Mermaid chart="nope2" />)
    expect(await screen.findByRole('alert')).toHaveTextContent('boom')
  })
})
