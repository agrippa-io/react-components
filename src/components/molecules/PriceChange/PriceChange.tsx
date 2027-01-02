import React from 'react'
import { Box, type SxProps, type Theme } from '@mui/material'

import { Money } from '../../atoms/Money'

export type PriceChangeDirection = 'up' | 'down' | 'same' | 'new'

export interface PriceChangeProps {
  /** The price now, in cents. `null` or `undefined` when there was none. */
  beforeCents: number | null | undefined
  /** The price after the change, in cents. */
  afterCents: number
  currency: string
  locale?: string
  /** Text after the price, for example `/ month`. */
  period?: string
  /** Screen reader wording; defaults to "was {before}, now {after}". */
  label?: string
  sx?: SxProps<Theme>
  className?: string
}

export const priceChangeDirection = (
  before: number | null | undefined,
  after: number,
): PriceChangeDirection => {
  if (before === null || before === undefined) return 'new'
  if (after > before) return 'up'
  if (after < before) return 'down'
  return 'same'
}

/** A price that changes: the old one struck through, an arrow, the new one. Same price: just the price. */
export function PriceChange({
  beforeCents,
  afterCents,
  currency,
  locale,
  period,
  label,
  sx,
  className,
}: PriceChangeProps) {
  const direction = priceChangeDirection(beforeCents, afterCents)
  const changed = direction === 'up' || direction === 'down'
  return (
    <Box
      component="span"
      data-ui="price-change"
      data-status={direction}
      className={className}
      sx={[
        { display: 'inline-flex', alignItems: 'baseline', gap: 0.75, flexWrap: 'wrap' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {changed && (
        <>
          <Box component="span" sx={{ position: 'absolute', left: -9999 }}>
            {label ?? 'was'}
          </Box>
          <Money
            cents={beforeCents}
            currency={currency}
            locale={locale}
            sx={{ color: 'text.secondary', textDecoration: 'line-through' }}
          />
          <Box component="span" aria-hidden="true" sx={{ color: 'text.secondary' }}>
            →
          </Box>
          <Box component="span" sx={{ position: 'absolute', left: -9999 }}>
            now
          </Box>
        </>
      )}
      <Money
        cents={afterCents}
        currency={currency}
        locale={locale}
        sx={{
          fontWeight: changed ? 700 : undefined,
          color: (t: Theme) =>
            direction === 'up'
              ? t.palette.warning.main
              : direction === 'down'
                ? t.palette.success.main
                : 'text.primary',
        }}
      />
      {period && (
        <Box component="span" sx={{ color: 'text.secondary', typography: 'caption' }}>
          {period}
        </Box>
      )}
    </Box>
  )
}
