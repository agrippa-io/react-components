import React, { useId, useState } from 'react'
import { Box, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'

import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { LinkList } from '../../../components/molecules/LinkList'
import { TrackerLink, TrackerStatusPill, monoFont } from '../../molecules/shared'
import type { SliceItemNode, SliceItemsTableProps } from '../../types'
import { RowToggle } from '../shared'

const doneCount = (items: SliceItemNode[]) => items.filter((i) => i.status === 'done').length

/** One item, and its children as an accordion when it has any (any depth). */
function ItemRow({
  item,
  depth,
  rowId,
  epicKey,
}: {
  item: SliceItemNode
  depth: number
  rowId?: string
  epicKey?: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const hasChildren = item.children.length > 0
  const childIds = item.children.map((_c, i) => `${id}-${i}`)
  const key = (
    <Typography component="span" sx={{ fontFamily: monoFont, fontSize: 13, whiteSpace: 'nowrap' }}>
      {item.key}
    </Typography>
  )
  return (
    <>
      <TableRow
        id={rowId}
        data-depth={depth}
        sx={depth > 0 ? { bgcolor: 'background.default' } : undefined}
      >
        <TableCell sx={{ pl: 1.5 + depth * 2.5 }}>
          {hasChildren ? (
            <RowToggle
              expanded={open}
              onToggle={() => setOpen(!open)}
              controls={childIds.join(' ')}
            >
              {key}
            </RowToggle>
          ) : (
            key
          )}
        </TableCell>
        <TableCell>
          {epicKey ? (
            <TrackerLink to={`/steps/${epicKey}:${item.key}`} color="inherit">
              {item.title}
            </TrackerLink>
          ) : (
            item.title
          )}
          {hasChildren && (
            <Typography component="span" variant="caption">
              {' '}
              ({doneCount(item.children)} of {item.children.length} done)
            </Typography>
          )}
        </TableCell>
        <TableCell>
          <TrackerStatusPill status={item.status} />
        </TableCell>
        <TableCell>
          {item.result ? <InlineMarkdown source={item.result} /> : null}
          <LinkList
            links={item.links.map((l) => ({
              label: l.label,
              url: l.url,
              state: l.state ?? undefined,
            }))}
          />
        </TableCell>
      </TableRow>
      {open &&
        item.children.map((c, i) => (
          <ItemRow key={c.key} item={c} depth={depth + 1} rowId={childIds[i]} epicKey={epicKey} />
        ))}
    </>
  )
}

/**
 * A slice's stages and steps: `# | Item | Status | Result`, child steps as
 * accordions. With `epicKey`, each title opens the step's page.
 */
export function SliceItemsTable({ items, label, epicKey, className }: SliceItemsTableProps) {
  if (!items.length) {
    return (
      <Typography variant="caption" className={className}>
        No items yet.
      </Typography>
    )
  }
  return (
    <Box
      className={className}
      data-ui="slice-items-table"
      sx={{
        overflowX: 'auto',
        bgcolor: 'background.paper',
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
      }}
    >
      <Table size="small" aria-label={label}>
        <TableHead>
          <TableRow>
            <TableCell>#</TableCell>
            <TableCell>Item</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Result</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((i) => (
            <ItemRow key={i.key} item={i} depth={0} epicKey={epicKey} />
          ))}
        </TableBody>
      </Table>
    </Box>
  )
}
