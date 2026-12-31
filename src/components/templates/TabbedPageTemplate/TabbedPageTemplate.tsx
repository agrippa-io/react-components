import React, { type ReactNode } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'

import { uiProps } from '../../atoms/Ui'
import { TabBar, type TabItem } from '../../molecules/TabBar'

export interface TabbedPageTemplateProps {
  /** The page header (a `PageHeader`). */
  header: ReactNode
  tabs: TabItem[]
  /** The value of the open tab. */
  value: string
  onChange: (value: string) => void
  /** Accessible name of the tab list. */
  tabsLabel?: string
  /** The body of the open tab. */
  children: ReactNode
  ui?: string
}

/** A page with tabs: header, the tab bar, the open tab's body. Controlled. */
export function TabbedPageTemplate({
  header,
  tabs,
  value,
  onChange,
  tabsLabel,
  children,
  ui,
}: TabbedPageTemplateProps) {
  return (
    <Stack component="main" gap={2} {...uiProps(ui ?? 'tabbed-page-template')}>
      {header}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <TabBar tabs={tabs} value={value} onChange={onChange} label={tabsLabel} />
      </Box>
      <Box data-slot="tab-body" role="tabpanel" sx={{ minWidth: 0 }}>
        {children}
      </Box>
    </Stack>
  )
}
