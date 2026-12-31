import React, { useState } from 'react'
import { Box, IconButton, SvgIcon, Tooltip } from '@mui/material'

const ContentCopyIcon = () => (
  <SvgIcon fontSize="small">
    <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" />
  </SvgIcon>
)
const CheckIcon = () => (
  <SvgIcon fontSize="small">
    <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" />
  </SvgIcon>
)

export interface CopyableCodeProps {
  /** The text shown and copied. */
  code: string
  /** Accessible name of the region and the copy button ("Install command"). */
  label: string
  maxHeight?: number | string
  testId?: string
}

/** Monospace, scrollable, keyboard-focusable text with a copy button. */
export function CopyableCode({ code, label, maxHeight = 360, testId }: CopyableCodeProps) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Box data-ui="copyable-code" data-testid={testId} sx={{ position: 'relative' }}>
      <Box
        component="pre"
        role="region"
        aria-label={label}
        tabIndex={0}
        sx={{
          m: 0,
          p: 1.5,
          pr: 5,
          maxHeight,
          overflow: 'auto',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
          fontSize: 13,
          lineHeight: 1.5,
          color: 'text.primary',
          bgcolor: 'background.default',
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          whiteSpace: 'pre',
          '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineStyle: 'solid' },
        }}
      >
        {code}
      </Box>
      <Tooltip title={copied ? 'Copied' : 'Copy'}>
        <IconButton
          size="small"
          aria-label={`Copy ${label}`}
          onClick={copy}
          sx={{ position: 'absolute', top: 4, right: 4 }}
        >
          {copied ? <CheckIcon /> : <ContentCopyIcon />}
        </IconButton>
      </Tooltip>
    </Box>
  )
}
