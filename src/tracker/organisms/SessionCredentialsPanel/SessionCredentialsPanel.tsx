import React from 'react'
import {
  Alert,
  CircularProgress,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'

import { SectionPanel } from '../../../components/molecules/SectionPanel'
import type { SessionCredentialsPanelProps } from '../../types/groupC'

export type { SessionCredentialsPanelProps }

/**
 * Which credential a session would get: for a session the user starts in the picked epic, per
 * provider, whose credential wins (theirs, then the epic's org's, then the host default) and
 * whether sessions there ask for it at all.
 */
export function SessionCredentialsPanel({
  epics,
  epic,
  onEpicChange,
  rows,
  loading = false,
  error = null,
  className,
}: SessionCredentialsPanelProps) {
  return (
    <SectionPanel title="Which one a session will use" className={className}>
      <Typography variant="body2" color="text.secondary">
        A session you start gets, for each provider it asks for, your own credential first, then the
        epic&apos;s org&apos;s, then the host default. Which providers a session asks for is the{' '}
        <code>sessionProviders</code> setting of its epic or stage.
      </Typography>
      {epic === null ? (
        <Typography variant="body2">You have no epics to start sessions in.</Typography>
      ) : (
        <TextField
          select
          size="small"
          label="Epic"
          value={epic}
          onChange={(e) => onEpicChange(e.target.value)}
          sx={{ maxWidth: 360 }}
        >
          {epics.map((k) => (
            <MenuItem key={k} value={k}>
              {k}
            </MenuItem>
          ))}
        </TextField>
      )}
      {loading && (
        <Stack alignItems="center" py={2}>
          <CircularProgress size={24} aria-label="Loading which credentials apply" />
        </Stack>
      )}
      {error && <Alert severity="error">Could not work out which credentials apply: {error}</Alert>}
      {rows && (
        <Table size="small" aria-label="Which one a session will use">
          <TableHead>
            <TableRow>
              <TableCell>Provider</TableCell>
              <TableCell>Asked for</TableCell>
              <TableCell>Session gets</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.provider} aria-label={p.name}>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>
                    {p.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    <code>{p.env}</code>
                  </Typography>
                </TableCell>
                <TableCell data-testid="requested">{p.requested ? 'yes' : 'no'}</TableCell>
                <TableCell>
                  <Typography variant="body2" data-testid="source">
                    {p.sourceText}
                  </Typography>
                  {p.connectionText && (
                    <Typography variant="caption" color="text.secondary">
                      {p.connectionText}
                    </Typography>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </SectionPanel>
  )
}
