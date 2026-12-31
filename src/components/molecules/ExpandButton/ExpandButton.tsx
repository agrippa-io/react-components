import React from 'react'
import { IconButton } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface ExpandButtonProps {
  expanded: boolean
  onToggle: () => void
  /** Accessible name; defaults to Expand / Collapse by state. */
  label?: string
  /** Id of the region it controls, for `aria-controls`. */
  controls?: string
  disabled?: boolean
  ui?: string
}

/** A chevron button that shows and flips an expanded state; controlled. */
export function ExpandButton({
  expanded,
  onToggle,
  label,
  controls,
  disabled,
  ui,
}: ExpandButtonProps) {
  return (
    <IconButton
      size="small"
      aria-label={label ?? (expanded ? 'Collapse' : 'Expand')}
      aria-expanded={expanded}
      aria-controls={controls}
      disabled={disabled}
      onClick={onToggle}
      {...uiProps(ui)}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="currentColor"
        style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }}
      >
        <path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z" />
      </svg>
    </IconButton>
  )
}
