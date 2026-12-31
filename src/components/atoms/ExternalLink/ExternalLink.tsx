import React from 'react'
import { Box, Link, type LinkProps } from '@mui/material'

const HTTP_URL = /^https?:\/\//i

/** Whether `url` is an absolute http(s) URL, the only kind rendered as an `href`. */
export const isHttpUrl = (url: string | null | undefined): url is string =>
  typeof url === 'string' && HTTP_URL.test(url)

export type ExternalLinkProps = Omit<LinkProps, 'href' | 'target' | 'rel'> & {
  href: string | null | undefined
}

/**
 * A link to a URL outside the app, opened in a new tab. Anything but an
 * absolute http(s) URL (`javascript:`, `data:`, a relative path) is shown as
 * its text, never as an `href`.
 */
export const ExternalLink = ({ href, children, sx, ...props }: ExternalLinkProps) => {
  if (!isHttpUrl(href)) {
    return (
      <Box component="span" data-unsafe-url="" sx={sx}>
        {children}
      </Box>
    )
  }
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer" sx={sx} {...props}>
      {children}
    </Link>
  )
}
