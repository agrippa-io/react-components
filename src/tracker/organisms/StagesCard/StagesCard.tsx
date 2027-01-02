import React, { type ReactNode } from 'react'
import {
  Box,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'

import { TonePill } from '../../../components/atoms/TonePill'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { TrackerLink } from '../../molecules/shared'
import type { FollowUpItem, SliceRowItem, StagesCardProps, ToneKey } from '../../types'
import { SliceRow } from '../SliceRow'
import { placeFollowUps } from './placeFollowUps'

const FOLLOW_UP_PILL: Record<FollowUpItem['status'], { label: string; tone: ToneKey }> = {
  open: { label: 'Open', tone: 'wip' },
  carried: { label: 'Carried', tone: 'out' },
  done: { label: 'Done', tone: 'done' },
}

/** A group's full-width heading row, with its count. */
function GroupRow({ title, count }: { title: string; count: number }) {
  return (
    <TableRow>
      <TableCell
        component="th"
        scope="rowgroup"
        colSpan={3}
        sx={{ bgcolor: 'background.default', fontWeight: 600, py: 1 }}
      >
        {title}
        <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
          {count}
        </Typography>
      </TableCell>
    </TableRow>
  )
}

function EmptyRow({ text }: { text: string }) {
  return (
    <TableRow>
      <TableCell colSpan={3}>
        <Typography variant="body2" color="text.secondary">
          {text}
        </Typography>
      </TableCell>
    </TableRow>
  )
}

/** A group: its heading row, then its rows (`rows`: there are some even with nothing counted), or `empty`. */
function Group({
  title,
  count,
  empty,
  rows = count > 0,
  children,
}: {
  title: string
  count: number
  empty: string
  rows?: boolean
  children: ReactNode
}) {
  return (
    <TableBody aria-label={title}>
      <GroupRow title={title} count={count} />
      {rows ? children : <EmptyRow text={empty} />}
    </TableBody>
  )
}

/** A follow-up in the stage columns: the step it came from, its text (and where it was carried), its state. */
function FollowUpRow({ followUp, epicKey }: { followUp: FollowUpItem; epicKey: string }) {
  const carried =
    followUp.status === 'carried' && followUp.carriedTo
      ? (followUp.carriedTo.split('/') as [string, string | undefined])
      : null
  const pill = FOLLOW_UP_PILL[followUp.status]
  return (
    <TableRow>
      <TableCell sx={{ minWidth: 160 }}>
        {followUp.itemKey ? (
          <TrackerLink to={`/steps/${epicKey}:${followUp.itemKey}`}>
            <b>{followUp.itemKey}</b>
          </TrackerLink>
        ) : (
          <Typography component="span" color="text.secondary">
            Epic
          </Typography>
        )}
      </TableCell>
      <TableCell>
        <InlineMarkdown source={followUp.text} />
        {carried && (
          <>
            {' → '}
            <Link href={`/epics/${encodeURIComponent(carried[0])}`} underline="hover">
              {carried[0]}
            </Link>
            {carried[1] && (
              <Typography component="span" variant="caption">
                {' '}
                ({carried[1]})
              </Typography>
            )}
          </>
        )}
      </TableCell>
      <TableCell sx={{ whiteSpace: 'nowrap' }}>
        <TonePill tone={pill.tone} label={pill.label} />
      </TableCell>
    </TableRow>
  )
}

/** A stage's follow-up notes, under its steps in the stage's accordion. */
function StageFollowUps({
  sliceKey,
  notes,
  epicKey,
}: {
  sliceKey: string
  notes: FollowUpItem[]
  epicKey: string
}) {
  return (
    <Box
      sx={{
        overflowX: 'auto',
        bgcolor: 'background.paper',
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
      }}
    >
      <Table size="small" aria-label={`${sliceKey} follow-ups`}>
        <TableHead>
          <TableRow>
            <TableCell>Follow-up on</TableCell>
            <TableCell>Note</TableCell>
            <TableCell>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {notes.map((f) => (
            <FollowUpRow key={f.id} followUp={f} epicKey={epicKey} />
          ))}
        </TableBody>
      </Table>
    </Box>
  )
}

/**
 * Every stage of the epic in one card: a single table with a full-width row
 * heading each group (Blocked, Active, Idle, Follow up, Completed). Stage rows
 * expand to their steps, then the open and carried follow-up notes raised on
 * those steps; completed ones show the closing date. Follow up holds the
 * follow-up stages (expanding the same way), then the notes on the epic itself
 * (or on no known step) in the same columns, with the done notes counted.
 */
export function StagesCard({ groups, followUps, epicKey, className }: StagesCardProps) {
  const all = [
    ...groups.blocked,
    ...groups.active,
    ...groups.idle,
    ...groups.followUp,
    ...groups.completed,
  ]
  // Done notes are only counted: a long epic closes dozens of them.
  const { bySlice, epic: ordered, done } = placeFollowUps(all, followUps)
  const row = (s: SliceRowItem, closed: boolean) => {
    const notes = bySlice[s.key]
    return (
      <SliceRow
        key={s.key}
        slice={s}
        showClosed={closed}
        epicKey={epicKey}
        note={
          notes && (
            <Typography component="span" variant="caption" color="text.secondary">
              {' '}
              · {notes.length} follow-up{notes.length === 1 ? '' : 's'}
            </Typography>
          )
        }
        extra={notes && <StageFollowUps sliceKey={s.key} notes={notes} epicKey={epicKey} />}
      />
    )
  }
  const stages = (slices: SliceRowItem[], closed = false) => slices.map((s) => row(s, closed))
  return (
    <Paper
      component="section"
      data-ui="stages-card"
      className={className}
      aria-labelledby="stages-card-title"
      sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}
    >
      <Stack sx={{ px: 2.5, pt: 2.5, pb: 1.5 }}>
        <Typography variant="h2" id="stages-card-title">
          Stages
        </Typography>
      </Stack>
      <Stack sx={{ overflowX: 'auto' }}>
        <Table size="small" aria-label="Stages">
          <TableHead>
            <TableRow>
              <TableCell>Stage</TableCell>
              <TableCell>Scope</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <Group title="Blocked" count={groups.blocked.length} empty="Nothing is blocked.">
            {stages(groups.blocked)}
          </Group>
          <Group title="Active" count={groups.active.length} empty="Nothing is being worked on.">
            {stages(groups.active)}
          </Group>
          <Group title="Idle" count={groups.idle.length} empty="No idle stages.">
            {stages(groups.idle)}
          </Group>
          <Group
            title="Follow up"
            count={groups.followUp.length + ordered.length}
            rows={groups.followUp.length + ordered.length + done > 0}
            empty="No follow-ups."
          >
            {groups.followUp.map((s) => row(s, s.status === 'done'))}
            {ordered.map((f) => (
              <FollowUpRow key={f.id} followUp={f} epicKey={epicKey} />
            ))}
            {done > 0 && <EmptyRow text={`${done} follow-up note${done === 1 ? '' : 's'} done`} />}
          </Group>
          <Group title="Completed" count={groups.completed.length} empty="No stages completed yet.">
            {stages(groups.completed, true)}
          </Group>
        </Table>
      </Stack>
    </Paper>
  )
}
