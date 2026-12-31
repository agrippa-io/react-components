import React, { type ReactNode } from 'react'

import { useDesignSystem } from '../../../provider/DesignSystemProvider'

export interface SvgLinkProps {
  /** Where the link goes (the provider's link component navigates there). */
  to: string
  /** The accessible name: what the link opens. */
  label: string
  className?: string
  children: ReactNode
}

/**
 * A link inside an `<svg>` (React makes it an SVG `<a>` there), rendered by
 * the provider's link component so a click navigates with the host's router.
 */
export const SvgLink = ({ to, label, className, children }: SvgLinkProps) => {
  const { linkComponent: Link } = useDesignSystem()
  return (
    <Link to={to} aria-label={label} className={className}>
      {children}
    </Link>
  )
}
