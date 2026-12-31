import React, { type ReactNode } from 'react'
import { Box, Typography, type SxProps, type Theme } from '@mui/material'

export interface KeyValueListItem {
  label: ReactNode
  value: ReactNode
}

export interface KeyValueListProps {
  items: KeyValueListItem[]
  /** Width of the label column. */
  labelWidth?: string | number
  /** Shown for a value that is null, undefined or an empty string. */
  empty?: ReactNode
  sx?: SxProps<Theme>
  className?: string
}

/** Labels and values as a description list (`dl`), for details that are not a table. */
export function KeyValueList({
  items,
  labelWidth = '40%',
  empty = '—',
  sx,
  className,
}: KeyValueListProps) {
  return (
    <Box
      component="dl"
      data-ui="key-value-list"
      className={className}
      sx={[
        {
          m: 0,
          display: 'grid',
          gridTemplateColumns: `minmax(0, ${typeof labelWidth === 'number' ? `${labelWidth}px` : labelWidth}) 1fr`,
          columnGap: 2,
          rowGap: 1,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {items.map((item, i) => (
        <React.Fragment key={i}>
          <Typography component="dt" variant="body2" color="text.secondary">
            {item.label}
          </Typography>
          <Typography component="dd" variant="body2" sx={{ m: 0 }}>
            {item.value === null || item.value === undefined || item.value === ''
              ? empty
              : item.value}
          </Typography>
        </React.Fragment>
      ))}
    </Box>
  )
}
