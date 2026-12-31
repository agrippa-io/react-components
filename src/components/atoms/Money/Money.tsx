import React from 'react'
import { Box, type BoxProps } from '@mui/material'

import { formatMoney, type FormatMoneyOptions } from './formatMoney'

export interface MoneyProps extends Omit<BoxProps<'span'>, 'children'>, FormatMoneyOptions {
  /** Integer minor units (cents). `null` or `undefined` renders the placeholder. */
  cents: number | null | undefined
  currency: string
  placeholder?: string
}

export const Money = ({
  cents,
  currency,
  locale,
  signDisplay,
  placeholder = '—',
  sx,
  ...props
}: MoneyProps) => (
  <Box
    component="span"
    sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', ...sx }}
    {...props}
  >
    {cents === null || cents === undefined
      ? placeholder
      : formatMoney(cents, currency, { locale, signDisplay })}
  </Box>
)
