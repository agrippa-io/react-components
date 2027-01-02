import React, { type ReactNode } from 'react'
import { ButtonBase } from '@mui/material'

/** The tracker's accordion trigger: a ▶ that turns a quarter when open, then the label. */
export function DisclosureButton({
  expanded,
  onToggle,
  controls,
  children,
}: {
  expanded: boolean
  onToggle: () => void
  controls: string
  children: ReactNode
}) {
  return (
    <ButtonBase
      onClick={onToggle}
      aria-expanded={expanded}
      aria-controls={controls}
      disableRipple
      sx={(t) => ({
        gap: 0.75,
        font: 'inherit',
        color: 'inherit',
        borderRadius: 0.5,
        justifyContent: 'flex-start',
        textAlign: 'left',
        alignItems: 'baseline',
        '&:focus-visible': { outline: `2px solid ${t.palette.primary.main}`, outlineOffset: 2 },
        '& .chev': {
          display: 'inline-block',
          fontSize: 11,
          color: 'text.secondary',
          transition: t.transitions.create('transform', { duration: 150 }),
          transform: expanded ? 'rotate(90deg)' : 'none',
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        },
      })}
    >
      <span className="chev" aria-hidden="true">
        ▶
      </span>
      {children}
    </ButtonBase>
  )
}
