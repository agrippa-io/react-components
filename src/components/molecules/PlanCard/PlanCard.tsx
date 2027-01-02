import React from 'react'
import { Box, Paper, Typography, type SxProps, type Theme } from '@mui/material'

import { TonePill } from '../../atoms/TonePill'
import { PriceChange } from '../PriceChange'

export interface PlanCardDeal {
  /** The badge, for example `20% off`. */
  label: string
  /** The price while the deal runs, in cents. */
  priceCents: number
  /** How long or how many invoices, for example `for the first 3 invoices`. */
  detail?: string
}

export interface PlanCardProps {
  name: string
  description?: string
  /** The normal price, in cents. */
  priceCents: number
  currency: string
  locale?: string
  /** Text after the price, for example `/ month`. */
  period?: string
  /** What the plan includes, one line each. */
  features?: string[]
  /** A deal on this plan; the normal price is struck through and the deal price leads. */
  deal?: PlanCardDeal
  /** Draws attention to the recommended plan. */
  highlighted?: boolean
  /** The call to action, for example a button; the app decides what it does. */
  action?: React.ReactNode
  sx?: SxProps<Theme>
  className?: string
}

/** A plan on the pricing page: name, price, what it includes, an optional deal and an action. */
export function PlanCard({
  name,
  description,
  priceCents,
  currency,
  locale,
  period,
  features,
  deal,
  highlighted,
  action,
  sx,
  className,
}: PlanCardProps) {
  return (
    <Paper
      data-ui="plan-card"
      data-status={deal ? 'deal' : 'standard'}
      variant="outlined"
      className={className}
      sx={[
        (t) => ({
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          minWidth: 240,
          ...(highlighted && { borderColor: t.palette.primary.main, borderWidth: 2 }),
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Typography variant="h6" component="h3">
          {name}
        </Typography>
        {deal && <TonePill tone="success" label={deal.label} />}
      </Box>
      {description && (
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      )}
      <Typography component="div" variant="h5" sx={{ fontWeight: 600 }}>
        <PriceChange
          beforeCents={deal ? priceCents : null}
          afterCents={deal ? deal.priceCents : priceCents}
          currency={currency}
          locale={locale}
          period={period}
        />
      </Typography>
      {deal?.detail && (
        <Typography variant="caption" color="text.secondary" data-ui="plan-card-deal-detail">
          {deal.detail}
        </Typography>
      )}
      {features && features.length > 0 && (
        <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
          {features.map((f) => (
            <Typography key={f} component="li" variant="body2">
              {f}
            </Typography>
          ))}
        </Box>
      )}
      {action && <Box sx={{ mt: 'auto', pt: 1 }}>{action}</Box>}
    </Paper>
  )
}
