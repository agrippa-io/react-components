import React from 'react'
import { Box } from '@mui/material'

import { MarkdownView, type MarkdownViewProps } from '../MarkdownView/MarkdownView'

export interface MarkdownBlockProps extends Omit<MarkdownViewProps, 'mermaid'> {
  /** Cap the height and scroll (px or CSS length). */
  maxHeight?: number | string
  /** Accessible name of the block. */
  label?: string
}

/** A bounded markdown block: a note, a description, a changelog entry. No diagrams. */
export function MarkdownBlock({ source, maxHeight, label, testId, sx }: MarkdownBlockProps) {
  return (
    <Box
      data-ui="markdown-block"
      role={label ? 'region' : undefined}
      aria-label={label}
      tabIndex={maxHeight ? 0 : undefined}
      sx={{ maxHeight, overflow: maxHeight ? 'auto' : undefined, fontSize: '0.9rem' }}
    >
      <MarkdownView source={source} mermaid={false} testId={testId} sx={sx} />
    </Box>
  )
}
