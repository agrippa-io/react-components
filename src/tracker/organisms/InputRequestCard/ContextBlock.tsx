import React from 'react'
import { Box, Typography } from '@mui/material'

import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'

type Block = { kind: 'p'; text: string } | { kind: 'ul'; items: string[] }

/** Split text into paragraphs (blank-line separated) and `-` / `*` bullet lists. */
export function contextBlocks(text: string): Block[] {
  const out: Block[] = []
  for (const chunk of text.split(/\n\s*\n/)) {
    const lines = chunk
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
    if (!lines.length) continue
    if (lines.every((l) => /^[-*]\s+/.test(l))) {
      out.push({ kind: 'ul', items: lines.map((l) => l.replace(/^[-*]\s+/, '')) })
    } else {
      out.push({ kind: 'p', text: lines.join(' ') })
    }
  }
  return out
}

/** A request's context: paragraphs and bullet lists with inline markdown, at the body size the tracker uses. */
export function ContextBlock({ text }: { text: string | null | undefined }) {
  if (!text) return null
  return (
    <Box sx={{ maxWidth: '76ch', '& > * + *': { mt: 1.25 } }}>
      {contextBlocks(text).map((b, i) =>
        b.kind === 'p' ? (
          <Typography key={i}>
            <InlineMarkdown source={b.text} />
          </Typography>
        ) : (
          <Box key={i} component="ul" sx={{ m: 0, pl: 3 }}>
            {b.items.map((it, j) => (
              <Typography key={j} component="li">
                <InlineMarkdown source={it} />
              </Typography>
            ))}
          </Box>
        ),
      )}
    </Box>
  )
}
