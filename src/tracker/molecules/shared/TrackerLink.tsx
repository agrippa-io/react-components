import React, { forwardRef, type ComponentProps } from 'react'
import { Link as MuiLink } from '@mui/material'

import { useDesignSystem } from '../../../provider/DesignSystemProvider'

/** The host's link component, taking MUI Link's ref without passing it on. */
const HostAnchor = forwardRef<HTMLAnchorElement, ComponentProps<'a'> & { to: string }>(
  function HostAnchor({ to, ...rest }, ref) {
    void ref
    const { linkComponent: Link } = useDesignSystem()
    return <Link to={to} {...rest} />
  },
)

type TrackerLinkProps = Omit<ComponentProps<typeof MuiLink>, 'href' | 'component'> & { to: string }

/** A MUI link that navigates with the host's link component (the app's router). */
export const TrackerLink = ({ to, ...rest }: TrackerLinkProps) => (
  <MuiLink component={HostAnchor} to={to} underline="hover" {...rest} />
)
