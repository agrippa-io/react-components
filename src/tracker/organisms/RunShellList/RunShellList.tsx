import React from 'react'
import { List, ListItemButton, ListItemText, ListSubheader, Stack, Typography } from '@mui/material'

import { TonePill } from '../../../components/atoms/TonePill'
import { since } from '../../format'
import { RUN_GROUPS, RUN_GROUP_LABEL } from '../../labels'
import type { RunShellListProps } from '../../types'
import { PILL_SX, mono } from '../shared'

/**
 * The Shell tab's master list: the epic's runs grouped Blocked, Running,
 * Idle, Complete (each heading kept, with a note when empty). Picking one
 * opens it in the detail pane.
 */
export function RunShellList({ groups, selectedId, onSelect, now, className }: RunShellListProps) {
  const clock = now ? Date.parse(now) : Date.now()
  return (
    <Stack component="nav" aria-label="Runs" className={className}>
      {RUN_GROUPS.map((g) => (
        <List
          key={g}
          dense
          disablePadding
          aria-label={RUN_GROUP_LABEL[g]}
          subheader={
            <ListSubheader
              component="div"
              disableSticky
              sx={{ bgcolor: 'transparent', lineHeight: 2.25, display: 'flex', gap: 1 }}
            >
              {RUN_GROUP_LABEL[g]}
              <Typography
                component="span"
                variant="caption"
                color="text.secondary"
                sx={{ lineHeight: 'inherit' }}
              >
                {groups[g].length}
              </Typography>
            </ListSubheader>
          }
        >
          {!groups[g].length && (
            <Typography
              variant="caption"
              color="text.secondary"
              component="li"
              sx={{ display: 'block', px: 2, pb: 1 }}
            >
              None
            </Typography>
          )}
          {groups[g].map((e) => {
            const selected = e.id === selectedId
            return (
              <ListItemButton
                key={e.id}
                selected={selected}
                aria-current={selected ? 'true' : undefined}
                onClick={() => onSelect(e.id)}
                sx={{ borderRadius: 1, alignItems: 'flex-start' }}
              >
                <ListItemText
                  disableTypography
                  primary={
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      gap={1}
                    >
                      <Typography sx={{ ...mono, fontSize: 13, fontWeight: selected ? 600 : 400 }}>
                        Run {e.id.slice(0, 8)}
                      </Typography>
                      <TonePill sx={PILL_SX} tone={e.pillTone} label={e.pillLabel} />
                    </Stack>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary" component="div">
                      started {since(e.createdAt, clock)} · {e.detail}
                    </Typography>
                  }
                />
              </ListItemButton>
            )
          })}
        </List>
      ))}
    </Stack>
  )
}
