import React, { Suspense, lazy } from 'react'

const MarkdownRenderer = lazy(() => import('../MarkdownView/MarkdownRenderer'))

export interface InlineMarkdownProps {
  /** Markdown for one line: emphasis, code, links. Paragraphs render as spans. */
  source: string
  className?: string
}

/** Markdown inside a line of text. Shows the raw text until the renderer loads. */
export function InlineMarkdown({ source, className }: InlineMarkdownProps) {
  return (
    <span data-ui="inline-markdown" className={className}>
      <Suspense fallback={source}>
        <MarkdownRenderer source={source} inline />
      </Suspense>
    </span>
  )
}
