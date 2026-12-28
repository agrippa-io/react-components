import React, { ComponentType, createContext, useContext } from 'react'

import { usePanel } from './Panel'

/** The props `SuggestionBox` from `@agrippa-io/ui-bridge/suggestions` takes. */
export interface ISuggestionBoxProps {
  panel: string
  target: string
  /** The field's own change handler: accepting runs it, so the form's validators run. */
  onChange: (value: string) => void
}

const SuggestionBoxContext = createContext<ComponentType<ISuggestionBoxProps> | undefined>(
  undefined,
)

/**
 * Turns suggestions on for every shared field below it. Pass the bridge's box once, at the app root:
 * `<SuggestionBoxProvider box={SuggestionBox}>` (`SuggestionBox` from `@agrippa-io/ui-bridge/suggestions`).
 * Without it, fields render no suggestion UI.
 */
export const SuggestionBoxProvider = ({
  box,
  children,
}: {
  box: ComponentType<ISuggestionBoxProps>
  children?: React.ReactNode
}) => <SuggestionBoxContext.Provider value={box}>{children}</SuggestionBoxContext.Provider>

/**
 * Renders the pending suggestion for a field beside it. Renders nothing without a provider, a
 * panel or a `ui` id, and never for a `sensitive` field.
 */
export const FieldSuggestion = ({
  ui,
  sensitive,
  onChange,
}: {
  ui?: string
  sensitive?: boolean
  onChange: (value: string) => void
}) => {
  const Box = useContext(SuggestionBoxContext)
  const panel = usePanel()
  if (!Box || !panel || !ui || sensitive) return null
  return <Box panel={panel} target={ui} onChange={onChange} />
}
