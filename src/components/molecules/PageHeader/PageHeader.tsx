import React, { type ReactNode } from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { LiveDot } from '../../atoms/LiveDot'
import { Eyebrow } from '../../atoms/Eyebrow'
import { uiProps } from '../../atoms/Ui'
import { Breadcrumbs, type BreadcrumbItem } from '../Breadcrumbs'

export interface PageHeaderProps {
  /** The page title, the page's one `h1`. */
  title: ReactNode
  /** Small label above the title; ignored when `breadcrumbs` is set. */
  eyebrow?: ReactNode
  /** Trail above the title; replaces the eyebrow. */
  breadcrumbs?: BreadcrumbItem[]
  /** Status next to the title (a pill, a chip). */
  status?: ReactNode
  /** Line under the title. */
  description?: ReactNode
  /** Buttons at the end of the header. */
  actions?: ReactNode
  /** Shows a live dot next to the title; true pulses, false is still. */
  live?: boolean
  /** Accessible name of the live dot. */
  liveLabel?: string
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
}

/** The header of a page: eyebrow or breadcrumbs, title, status, live indicator, actions. */
export const PageHeader = ({
  title,
  eyebrow,
  breadcrumbs,
  status,
  description,
  actions,
  live,
  liveLabel = 'Live',
  ui,
}: PageHeaderProps) => (
  <Stack
    component="header"
    direction="row"
    alignItems="flex-start"
    justifyContent="space-between"
    flexWrap="wrap"
    gap={2}
    sx={{ mb: 2 }}
    {...uiProps(ui ?? 'page-header')}
  >
    <Box sx={{ minWidth: 0 }}>
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <Box sx={{ mb: 0.5 }}>
          <Breadcrumbs items={breadcrumbs} />
        </Box>
      ) : eyebrow ? (
        <Eyebrow>{eyebrow}</Eyebrow>
      ) : null}
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        <Typography variant="h4" component="h1">
          {title}
        </Typography>
        {live !== undefined && <LiveDot live={live} label={liveLabel} />}
        {status}
      </Stack>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {description}
        </Typography>
      )}
    </Box>
    {actions && (
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        {actions}
      </Stack>
    )}
  </Stack>
)
