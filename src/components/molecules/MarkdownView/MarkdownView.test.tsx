import React from 'react'
import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'

import { MarkdownView } from './MarkdownView'
import { MarkdownBlock } from '../MarkdownBlock/MarkdownBlock'
import { InlineMarkdown } from '../InlineMarkdown/InlineMarkdown'

vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn(async () => ({ svg: '<svg data-testid="diagram"></svg>' })),
  },
}))

// The first import of the lazy renderer is slow on a cold, busy machine.
beforeAll(async () => {
  await import('./MarkdownRenderer')
}, 30000)

describe('MarkdownView', () => {
  it('renders headings, emphasis and tables', async () => {
    render(
      <MarkdownView
        source={'# Title\n\nsome **bold** text\n\n| a | b |\n|---|---|\n| 1 | 2 |'}
        testId="md"
      />,
    )
    expect(await screen.findByRole('heading', { name: 'Title' })).toBeTruthy()
    expect(screen.getByText('bold').tagName).toBe('STRONG')
    expect(screen.getByRole('table')).toBeTruthy()
    expect(screen.getByTestId('md')).toHaveAttribute('data-ui', 'markdown-view')
  })

  it('draws a mermaid fence as a diagram', async () => {
    render(<MarkdownView source={'```mermaid\ngraph TD; A-->B\n```'} />)
    expect(await screen.findByTestId('diagram')).toBeTruthy()
  })

  it('leaves a mermaid fence as code when diagrams are off', async () => {
    render(<MarkdownView mermaid={false} source={'```mermaid\ngraph TD; A-->B\n```'} />)
    expect(await screen.findByText(/graph TD/)).toBeTruthy()
    expect(screen.queryByTestId('diagram')).toBeNull()
  })

  it('keeps other fences as code', async () => {
    render(<MarkdownView source={'```js\nconst x = 1\n```'} />)
    expect(await screen.findByText('const x = 1')).toBeTruthy()
  })
})

describe('MarkdownView options', () => {
  it('keeps a fence without a language as code', async () => {
    render(<MarkdownView source={'```\nplain\n```'} sx={{ mt: 1 }} />)
    expect(await screen.findByText('plain')).toBeTruthy()
  })

  it('accepts an sx array', async () => {
    render(<MarkdownView source="x" sx={[{ mt: 1 }, { mb: 1 }]} />)
    expect(await screen.findByText('x')).toBeTruthy()
  })
})

describe('MarkdownBlock', () => {
  it('is a plain block without a label or cap', async () => {
    render(<MarkdownBlock source="plain block" />)
    expect(await screen.findByText('plain block')).toBeTruthy()
    expect(screen.queryByRole('region')).toBeNull()
  })

  it('is a named, scrollable region when capped', async () => {
    render(<MarkdownBlock source="hello" label="Note" maxHeight={80} />)
    expect(await screen.findByText('hello')).toBeTruthy()
    expect(screen.getByRole('region', { name: 'Note' })).toHaveAttribute('tabindex', '0')
  })
})

describe('InlineMarkdown', () => {
  it('renders inline formatting without a paragraph', async () => {
    const { container } = render(<InlineMarkdown source="use `npm i` now" />)
    expect(await screen.findByText('npm i')).toBeTruthy()
    expect(container.querySelector('p')).toBeNull()
  })
})
