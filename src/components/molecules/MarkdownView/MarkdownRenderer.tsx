import React, { type ReactNode } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

export interface MarkdownRendererProps {
  source: string
  /** Render paragraphs as spans, so the text sits inside a line. */
  inline?: boolean
  /** Replaces a fenced block of one language, e.g. `mermaid`. */
  renderFence?: (language: string, code: string) => ReactNode | undefined
}

/** The one place that imports react-markdown; every markdown molecule loads it lazily. */
export default function MarkdownRenderer({ source, inline, renderFence }: MarkdownRendererProps) {
  const components: Components = {}
  if (inline) {
    components.p = ({ children }) => <span>{children}</span>
  }
  if (renderFence) {
    components.pre = ({ children }) => {
      const code = React.Children.toArray(children)[0] as React.ReactElement<{
        className?: string
        children?: ReactNode
      }>
      const language = /language-(\w+)/.exec(code.props.className ?? '')?.[1]
      if (language) {
        const replaced = renderFence(language, String(code.props.children).replace(/\n$/, ''))
        if (replaced !== undefined) return <>{replaced}</>
      }
      return <pre>{children}</pre>
    }
  }
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {source}
    </ReactMarkdown>
  )
}
