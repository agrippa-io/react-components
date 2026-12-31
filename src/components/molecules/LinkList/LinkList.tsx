import React from 'react'
import { Stack, type SxProps, type Theme } from '@mui/material'

import { ExternalLink } from '../../atoms/ExternalLink'

export interface LinkListItem {
  label: string
  url: string
  /** Shown after the label in brackets, e.g. `merged`. */
  state?: string
}

export interface LinkListProps {
  links: LinkListItem[]
  sx?: SxProps<Theme>
  className?: string
}

/** A wrapped row of external links (PRs, releases, docs). Renders nothing when empty. */
export function LinkList({ links, sx, className }: LinkListProps) {
  if (!links.length) return null
  return (
    <Stack
      data-ui="link-list"
      direction="row"
      gap={1}
      flexWrap="wrap"
      className={className}
      sx={[{ mt: 0.5 }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {links.map((l) => (
        <ExternalLink key={l.url} href={l.url} variant="caption" sx={{ fontFamily: 'monospace' }}>
          {l.label}
          {l.state ? ` (${l.state})` : ''}
        </ExternalLink>
      ))}
    </Stack>
  )
}
