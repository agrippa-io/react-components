import React, { type ReactNode } from 'react'
import { Breadcrumbs as MuiBreadcrumbs, Link, Typography } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface BreadcrumbItem {
  label: ReactNode
  /** Link target; the last item (the current page) has none. */
  href?: string
  /** Click handler for client-side routing; used with or without `href`. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[]
  /** Separator between items. */
  separator?: ReactNode
  /** The element id (`data-ui`), emitted only when set. */
  ui?: string
}

/** A trail of ancestors ending in the current page. */
export const Breadcrumbs = ({ items, separator = '/', ui }: BreadcrumbsProps) => (
  <MuiBreadcrumbs aria-label="Breadcrumbs" separator={separator} {...uiProps(ui)}>
    {items.map((item, i) => {
      const last = i === items.length - 1
      if (last || (!item.href && !item.onClick)) {
        return (
          <Typography
            key={i}
            variant="body2"
            color={last ? 'text.primary' : 'text.secondary'}
            aria-current={last ? 'page' : undefined}
          >
            {item.label}
          </Typography>
        )
      }
      return (
        <Link
          key={i}
          href={item.href}
          onClick={item.onClick}
          underline="hover"
          color="text.secondary"
          variant="body2"
        >
          {item.label}
        </Link>
      )
    })}
  </MuiBreadcrumbs>
)
