import React from 'react'
import { Box, Tab, Tabs, Tooltip } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface TabItem {
  value: string
  label: string
  /** Disables the tab. */
  disabled?: boolean
  /** Why it is disabled; shown as a tooltip and read by assistive tech. */
  disabledReason?: string
}

export interface TabBarProps {
  tabs: TabItem[]
  value: string
  onChange: (value: string) => void
  /** Accessible name of the tab list. */
  label?: string
  ui?: string
}

/** A row of tabs; a disabled tab can say why. Controlled. */
export function TabBar({ tabs, value, onChange, label = 'Tabs', ui }: TabBarProps) {
  return (
    <Tabs
      value={value}
      onChange={(_, v: string) => onChange(v)}
      aria-label={label}
      variant="scrollable"
      scrollButtons="auto"
      {...uiProps(ui)}
    >
      {tabs.map((t) => {
        const tab = (
          <Tab
            key={t.value}
            value={t.value}
            label={t.label}
            disabled={t.disabled}
            aria-description={t.disabled ? t.disabledReason : undefined}
          />
        )
        if (!(t.disabled && t.disabledReason)) return tab
        // A disabled button swallows pointer events: wrap it so the tooltip shows.
        return (
          <Tooltip key={t.value} title={t.disabledReason}>
            <Box component="span" sx={{ display: 'inline-flex' }}>
              {tab}
            </Box>
          </Tooltip>
        )
      })}
    </Tabs>
  )
}
