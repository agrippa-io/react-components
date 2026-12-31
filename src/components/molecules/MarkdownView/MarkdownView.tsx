import React, { Suspense, lazy } from 'react'
import { Box, CircularProgress, type SxProps, type Theme } from '@mui/material'

import { Mermaid } from '../Mermaid/Mermaid'

const MarkdownRenderer = lazy(() => import('./MarkdownRenderer'))

export interface MarkdownViewProps {
  /** Markdown source (GitHub flavour: tables, task lists, strikethrough). */
  source: string
  /** Draw fenced `mermaid` blocks as diagrams (default true). */
  mermaid?: boolean
  testId?: string
  sx?: SxProps<Theme>
}

export const proseSx: SxProps<Theme> = {
  color: 'text.primary',
  lineHeight: 1.6,
  overflowWrap: 'anywhere',
  '& h1, & h2, & h3, & h4': { mt: 3, mb: 1, lineHeight: 1.25 },
  '& h1': { fontSize: '1.75rem' },
  '& h2': { fontSize: '1.4rem' },
  '& h3': { fontSize: '1.15rem' },
  '& p, & ul, & ol, & blockquote, & table, & pre': { mt: 0, mb: 1.5 },
  '& a': { color: 'primary.main' },
  '& code': {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    fontSize: '0.875em',
    bgcolor: 'action.hover',
    px: 0.5,
    borderRadius: 0.5,
  },
  '& pre': {
    p: 1.5,
    overflow: 'auto',
    bgcolor: 'background.default',
    border: 1,
    borderColor: 'divider',
    borderRadius: 1,
  },
  '& pre code': { bgcolor: 'transparent', p: 0 },
  '& blockquote': { m: 0, pl: 2, borderLeft: 3, borderColor: 'divider', color: 'text.secondary' },
  '& table': { borderCollapse: 'collapse' },
  '& th, & td': { border: 1, borderColor: 'divider', px: 1, py: 0.5, textAlign: 'left' },
}

/** A markdown document. The renderer is a separate chunk, loaded on first use. */
export function MarkdownView({ source, mermaid = true, testId, sx }: MarkdownViewProps) {
  return (
    <Box
      data-ui="markdown-view"
      data-testid={testId}
      sx={[proseSx, ...(Array.isArray(sx) ? sx : [sx])] as SxProps<Theme>}
    >
      <Suspense fallback={<CircularProgress size={20} aria-label="Loading" />}>
        <MarkdownRenderer
          source={source}
          renderFence={
            mermaid
              ? (lang, code) => (lang === 'mermaid' ? <Mermaid chart={code} /> : undefined)
              : undefined
          }
        />
      </Suspense>
    </Box>
  )
}
