import React from 'react'

import { useDesignSystem, type LinkComponentProps } from '../../../provider/DesignSystemProvider'

export type AppLinkProps = LinkComponentProps

/** A link rendered by the host's link component (a plain anchor by default). */
export const AppLink = (props: AppLinkProps) => {
  const { linkComponent: Link } = useDesignSystem()
  return <Link {...props} />
}
