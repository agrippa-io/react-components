import React from 'react'

import { SvgIcon, type SvgIconProps } from '@mui/material'

export type OAuthProvider = 'google' | 'apple' | 'microsoft' | 'github'

export interface OAuthProviderIconProps extends SvgIconProps {
  provider: OAuthProvider
}

// Provider marks are simplified glyphs in each vendor's own colours. Those
// colours are the vendor's brand, not the theme's, so they stay in the marks.
export const OAuthProviderIcon = ({ provider, ...props }: OAuthProviderIconProps) => {
  switch (provider) {
    case 'google':
      return (
        <SvgIcon viewBox="0 0 48 48" {...props}>
          <path
            fill="#FFC107"
            d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"
          />
          <path
            fill="#FF3D00"
            d="M6.3 14.7l6.6 4.8C14.6 16 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 16.1 4 9.2 8.6 6.3 14.7z"
          />
          <path
            fill="#4CAF50"
            d="M24 44c5.4 0 10.3-2.1 14-5.4l-6.5-5.5c-2 1.5-4.5 2.4-7.5 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.1 39.4 16 44 24 44z"
          />
          <path
            fill="#1976D2"
            d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.3-4.0 5.7l6.5 5.5C40.7 36.8 44 30.9 44 24c0-1.3-.1-2.3-.4-3.5z"
          />
        </SvgIcon>
      )
    case 'apple':
      return (
        <SvgIcon viewBox="0 0 24 24" {...props}>
          <path
            fill="currentColor"
            d="M16.365 1.43c0 1.14-.41 2.2-1.22 3.06-.97 1.06-2.55 1.86-3.84 1.76-.16-1.1.36-2.25 1.16-3.04.86-.86 2.3-1.55 3.4-1.78.13 0 .26 0 .5 0zM21 17.18c-.62 1.44-.92 2.08-1.71 3.34-1.12 1.78-2.69 4-4.65 4.02-1.74.02-2.19-1.13-4.55-1.12-2.36.01-2.85 1.14-4.59 1.12-1.96-.02-3.45-2.02-4.57-3.8C-1.85 16.39-2.18 9.99 2.78 6.74c1.4-.92 2.93-1.42 4.38-1.42 1.78 0 2.9 1.12 4.36 1.12 1.42 0 2.27-1.12 4.33-1.12 1.55 0 3.2.84 4.37 2.3-3.84 2.1-3.22 7.6.78 9.56z"
          />
        </SvgIcon>
      )
    case 'microsoft':
      return (
        <SvgIcon viewBox="0 0 24 24" {...props}>
          <path fill="#F25022" d="M2 2h9.5v9.5H2z" />
          <path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z" />
          <path fill="#00A4EF" d="M2 12.5h9.5V22H2z" />
          <path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z" />
        </SvgIcon>
      )
    case 'github':
      return (
        <SvgIcon viewBox="0 0 24 24" {...props}>
          <path
            fill="currentColor"
            d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.4-1.3-1.8-1.3-1.8-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 1.8 2.7 1.3 3.4 1 .1-.7.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2.9-.3 1.9-.4 2.9-.4s2 .1 2.9.4c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z"
          />
        </SvgIcon>
      )
  }
}
