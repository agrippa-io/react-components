import React from 'react'

import { uiProps } from '../Ui'
import { useDesignSystem, type LinkComponentProps } from '../../../provider/DesignSystemProvider'

export type AppLinkProps = LinkComponentProps & {
  /** The element id (`data-ui`), emitted only when set. */
  ui?: string
}

/** A link rendered by the host's link component (a plain anchor by default). */
export const AppLink = ({ ui, ...props }: AppLinkProps) => {
  const { linkComponent: Link } = useDesignSystem()
  return <Link {...uiProps(ui)} {...props} />
}
