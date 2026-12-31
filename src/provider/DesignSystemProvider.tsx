import React, { createContext, useContext, useMemo } from 'react'
import type { AnchorHTMLAttributes, ComponentType, ReactNode } from 'react'
import { ThemeProvider, type Theme } from '@mui/material/styles'

// D4 (design-system-1): one provider carries what a generic component must not
// import itself: a link component (each app passes its router's Link), a clock
// (so stories and screenshots are stable) and the theme. Every value has a
// default that works with no provider: a plain anchor, the real clock, and no
// theme override. Permission checks stay in the app.

export type LinkComponentProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string
}

export type LinkComponent = ComponentType<LinkComponentProps>

export interface DesignSystemContextValue {
  linkComponent: LinkComponent
  now: () => Date
}

/** A plain anchor: `to` becomes `href`. */
export const DefaultLink: LinkComponent = ({ to, ...rest }) => <a href={to} {...rest} />

export const defaultDesignSystem: DesignSystemContextValue = {
  linkComponent: DefaultLink,
  now: () => new Date(),
}

export const DesignSystemContext = createContext<DesignSystemContextValue>(defaultDesignSystem)

export interface DesignSystemProviderProps {
  /** The router's link, taking `to`. Default: a plain anchor. */
  linkComponent?: LinkComponent
  /** The clock. Default: the real clock. Pass a fixed one in stories and tests. */
  now?: () => Date
  /** A MUI theme. Default: none, the surrounding theme applies. */
  theme?: Theme
  children?: ReactNode
}

export const DesignSystemProvider = ({
  linkComponent,
  now,
  theme,
  children,
}: DesignSystemProviderProps) => {
  const parent = useContext(DesignSystemContext)
  const value = useMemo<DesignSystemContextValue>(
    () => ({
      linkComponent: linkComponent ?? parent.linkComponent,
      now: now ?? parent.now,
    }),
    [linkComponent, now, parent],
  )
  const body = <DesignSystemContext.Provider value={value}>{children}</DesignSystemContext.Provider>
  return theme ? <ThemeProvider theme={theme}>{body}</ThemeProvider> : body
}

export const useDesignSystem = (): DesignSystemContextValue => useContext(DesignSystemContext)
