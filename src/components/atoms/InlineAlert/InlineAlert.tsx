import React, { type ReactNode } from 'react'
import { Alert, AlertTitle, type AlertProps } from '@mui/material'

import { uiProps } from '../Ui'

export interface InlineAlertProps extends Pick<
  AlertProps,
  'severity' | 'variant' | 'icon' | 'role' | 'sx' | 'className'
> {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** Bold first line above the message. */
  title?: ReactNode
  /** Control at the end of the alert, for example a Retry button. */
  action?: ReactNode
  /** The message. */
  children?: ReactNode
}

/** The one alert shape the apps repeat: a severity, an optional title, a message and an optional action. */
export function InlineAlert({
  severity = 'info',
  title,
  action,
  children,
  ui,
  ...rest
}: InlineAlertProps) {
  return (
    <Alert severity={severity} action={action} {...uiProps(ui ?? 'inline-alert')} {...rest}>
      {title ? <AlertTitle>{title}</AlertTitle> : null}
      {children}
    </Alert>
  )
}
