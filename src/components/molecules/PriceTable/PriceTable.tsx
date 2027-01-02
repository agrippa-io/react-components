import React, { useEffect, useState } from 'react'
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  type SxProps,
  type Theme,
} from '@mui/material'

import { TonePill } from '../../atoms/TonePill'
import { formatMoney } from '../../atoms/Money'
import { PriceChange } from '../PriceChange'

export interface PriceTableRow {
  id: string
  /** What is priced, for example `Team, per month`. */
  label: string
  /** The price on sale now, in cents. `null` when there is none yet. */
  currentCents: number | null
  /** The draft price, in cents. Equal to `currentCents` when the row is unchanged. */
  draftCents: number
  /** Why the draft value is not acceptable; shown under the field. */
  error?: string
  /** Muted line under the label. */
  detail?: string
}

export interface PriceTableProps {
  rows: PriceTableRow[]
  currency: string
  locale?: string
  /** Called with the new price in cents once the typed text is a valid amount. */
  onChange?: (id: string, cents: number) => void
  /** Show prices as text, with no fields. */
  readOnly?: boolean
  /** Fields are shown but cannot be edited. */
  disabled?: boolean
  /** Column headings and messages; English by default. */
  labels?: { item?: string; current?: string; draft?: string; changed?: string; invalid?: string }
  sx?: SxProps<Theme>
  className?: string
}

const AMOUNT = /^\d{1,9}(\.\d{1,2})?$/

/** Parses `19.99` or `20` into cents; anything else is `null`. Two-decimal currencies only. */
export const parseAmount = (text: string): number | null => {
  const t = text.trim()
  if (!AMOUNT.test(t)) return null
  const [whole, frac = ''] = t.split('.')
  return Number(whole) * 100 + Number(frac.padEnd(2, '0'))
}

const toText = (cents: number) => (cents / 100).toFixed(2)

interface PriceFieldProps {
  row: PriceTableRow
  disabled?: boolean
  invalid: string
  onChange?: (id: string, cents: number) => void
}

function PriceField({ row, disabled, invalid, onChange }: PriceFieldProps) {
  const [text, setText] = useState(toText(row.draftCents))
  useEffect(() => {
    setText((prev) => (parseAmount(prev) === row.draftCents ? prev : toText(row.draftCents)))
  }, [row.draftCents])
  const bad = parseAmount(text) === null
  const message = bad ? invalid : row.error
  return (
    <TextField
      size="small"
      value={text}
      disabled={disabled}
      error={Boolean(message)}
      helperText={message}
      onChange={(e) => {
        setText(e.target.value)
        const cents = parseAmount(e.target.value)
        if (cents !== null) onChange?.(row.id, cents)
      }}
      inputProps={{
        'aria-label': row.label,
        inputMode: 'decimal',
        'data-ui': 'price-table-input',
      }}
      sx={{ width: 140 }}
    />
  )
}

/** The price list as a table: the price now, a field for the draft, and every changed row marked. */
export function PriceTable({
  rows,
  currency,
  locale,
  onChange,
  readOnly,
  disabled,
  labels,
  sx,
  className,
}: PriceTableProps) {
  const l = {
    item: 'Price',
    current: 'On sale now',
    draft: 'Draft',
    changed: 'Changed',
    invalid: 'Enter an amount such as 19.99',
    ...labels,
  }
  return (
    <Box data-ui="price-table" className={className} sx={sx}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{l.item}</TableCell>
            <TableCell align="right">{l.current}</TableCell>
            <TableCell>{l.draft}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const changed = row.currentCents !== row.draftCents
            return (
              <TableRow
                key={row.id}
                data-ui="price-table-row"
                data-status={changed ? 'changed' : 'unchanged'}
                sx={changed ? { backgroundColor: (t) => t.palette.action.selected } : undefined}
              >
                <TableCell>
                  <Typography variant="body2">{row.label}</Typography>
                  {row.detail && (
                    <Typography variant="caption" color="text.secondary">
                      {row.detail}
                    </Typography>
                  )}
                </TableCell>
                <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {row.currentCents === null
                    ? '—'
                    : formatMoney(row.currentCents, currency, { locale })}
                </TableCell>
                <TableCell>
                  <Box
                    sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, flexWrap: 'wrap' }}
                  >
                    {readOnly ? (
                      <PriceChange
                        beforeCents={row.currentCents}
                        afterCents={row.draftCents}
                        currency={currency}
                        locale={locale}
                      />
                    ) : (
                      <PriceField
                        row={row}
                        disabled={disabled}
                        invalid={l.invalid}
                        onChange={onChange}
                      />
                    )}
                    {changed && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minHeight: 40 }}>
                        {!readOnly && (
                          <PriceChange
                            beforeCents={row.currentCents}
                            afterCents={row.draftCents}
                            currency={currency}
                            locale={locale}
                          />
                        )}
                        <TonePill tone="info" label={l.changed} />
                      </Box>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Box>
  )
}
