import React, { useId, useState } from 'react'
import { Box, TableCell, TableRow, Typography } from '@mui/material'

import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { TrackerLink, TrackerStatusPill, monoFont } from '../../molecules/shared'
import type { SliceRowProps } from '../../types'
import { SliceItemsTable } from '../SliceItemsTable'
import { RowToggle } from '../shared'

/**
 * One slice's row; with items (or `extra`) it expands to that slice's items
 * table, then `extra`. `note` sits after the name. Completed rows show the closing date.
 * Render it inside a table body.
 */
export function SliceRow({ slice, showClosed, epicKey, extra, note }: SliceRowProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const name = (
    <>
      <b>{slice.key}</b> {slice.title}
      {note}
    </>
  )
  return (
    <>
      <TableRow>
        <TableCell sx={{ minWidth: 160 }}>
          {slice.items.length || extra ? (
            <RowToggle expanded={open} onToggle={() => setOpen(!open)} controls={id}>
              <span>{name}</span>
            </RowToggle>
          ) : (
            name
          )}
        </TableCell>
        <TableCell>
          <InlineMarkdown source={slice.scope} />
          {epicKey && (
            <TrackerLink
              to={`/stages/${epicKey}:${slice.key}`}
              sx={{ ml: 1, fontSize: 13, whiteSpace: 'nowrap' }}
              aria-label={`Open stage ${slice.key}`}
            >
              Stage page
            </TrackerLink>
          )}
        </TableCell>
        <TableCell sx={{ whiteSpace: 'nowrap' }}>
          {showClosed && slice.closedOn ? (
            <Typography component="span" sx={{ fontFamily: monoFont, fontSize: 13 }}>
              {slice.closedOn}
            </Typography>
          ) : (
            <TrackerStatusPill status={slice.status} />
          )}
        </TableCell>
      </TableRow>
      {open && (
        <TableRow id={id}>
          <TableCell colSpan={3} sx={{ bgcolor: 'background.default' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <SliceItemsTable items={slice.items} label={`${slice.key} items`} epicKey={epicKey} />
              {extra}
            </Box>
          </TableCell>
        </TableRow>
      )}
    </>
  )
}
