import React, { useEffect, useId, useState } from 'react'
import { Box, CircularProgress } from '@mui/material'
import type { Mermaid as MermaidApi } from 'mermaid'

// Mermaid is large, so it is imported on first render and initialised once.
let apiPromise: Promise<MermaidApi> | null = null
const loadMermaid = () => {
  if (!apiPromise) {
    apiPromise = import('mermaid').then(({ default: mermaid }) => {
      mermaid.initialize({ startOnLoad: false, theme: 'base', securityLevel: 'strict' })
      return mermaid
    })
  }
  return apiPromise
}

export interface MermaidProps {
  /** Diagram source (flowchart, sequenceDiagram, erDiagram, ...). */
  chart: string
  /** Caption shown beneath the diagram. */
  caption?: string
  testId?: string
}

/** Renders a Mermaid diagram to inline SVG; the library is a separate chunk. */
export function Mermaid({ chart, caption, testId }: MermaidProps) {
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const [svg, setSvg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setSvg('')
    setError('')
    loadMermaid()
      .then((mermaid) => mermaid.render(id, chart.trim()))
      .then((result) => {
        if (!cancelled) setSvg(result.svg)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [id, chart])

  return (
    <Box
      component="figure"
      data-ui="mermaid"
      data-testid={testId}
      sx={{
        my: 2,
        mx: 0,
        p: 2,
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        bgcolor: 'background.default',
        overflowX: 'auto',
        textAlign: 'center',
        '& svg': { maxWidth: '100%', height: 'auto' },
      }}
    >
      {error ? (
        <Box
          component="pre"
          role="alert"
          sx={{ color: 'error.main', textAlign: 'left', m: 0, fontSize: 12 }}
        >
          Diagram failed to render: {error}
        </Box>
      ) : svg ? (
        <Box dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <CircularProgress size={24} aria-label="Loading diagram" />
      )}
      {caption && (
        <Box
          component="figcaption"
          sx={{ mt: 1.5, fontSize: 13, color: 'text.secondary', fontStyle: 'italic' }}
        >
          {caption}
        </Box>
      )}
    </Box>
  )
}
