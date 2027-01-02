import React, { useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'

import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { formatDate } from '../../format'
import { CredentialDialog } from '../../molecules/CredentialDialog'
import type {
  CredentialPutModel,
  CredentialProviderItem,
  CredentialsPanelProps,
} from '../../types/groupC'

export type { CredentialsPanelProps }

// The API's failures are errors with a message; so are fetch's.
const message = (err: unknown) => (err as Error).message

/**
 * One owner's connected credentials: a row per registered provider with
 * "connected · last 4" (or not connected), its label and when a session last
 * used it, and Connect / Replace / Remove. Values are write-only: the panel
 * only ever shows metadata, so there is nothing to reveal.
 */
export function CredentialsPanel({
  title,
  description,
  ownerText,
  providers,
  credentials,
  onSave,
  onRemove,
  className,
}: CredentialsPanelProps) {
  const stored = new Map(credentials.map((c) => [c.provider, c]))
  const [editing, setEditing] = useState<CredentialProviderItem | null>(null)
  const [removing, setRemoving] = useState<CredentialProviderItem | null>(null)
  const [pending, setPending] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [removeError, setRemoveError] = useState<string | null>(null)

  const edit = (p: CredentialProviderItem) => {
    setSaveError(null)
    setEditing(p)
  }
  const save = async (body: CredentialPutModel) => {
    const provider = editing!
    setPending(true)
    try {
      await onSave(provider.key, body)
      setEditing(null)
    } catch (err) {
      setSaveError(message(err))
    } finally {
      setPending(false)
    }
  }
  const remove = async () => {
    const provider = removing!
    setPending(true)
    setRemoveError(null)
    try {
      await onRemove(provider.key)
    } catch (err) {
      setRemoveError(`Could not remove the ${provider.name} credential: ${message(err)}`)
    } finally {
      setPending(false)
      setRemoving(null)
    }
  }

  return (
    <SectionPanel title={title} className={className}>
      <Typography variant="body2" color="text.secondary">
        {description}
      </Typography>
      {removeError && (
        <Alert severity="error" role="alert">
          {removeError}
        </Alert>
      )}
      <Table size="small" aria-label={title}>
        <TableHead>
          <TableRow>
            <TableCell>Provider</TableCell>
            <TableCell>Credential</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {providers.map((p) => {
            const c = stored.get(p.key)
            return (
              <TableRow key={p.key} aria-label={p.name}>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>
                    {p.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    <code>{p.env}</code> · {p.description}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography
                    variant="body2"
                    data-testid="connection"
                    color={c ? 'text.primary' : 'text.secondary'}
                  >
                    {c ? c.connectionText : 'not connected'}
                  </Typography>
                  {c && (
                    <Typography variant="caption" color="text.secondary" component="div">
                      {c.label ? `${c.label} · ` : ''}
                      {c.replaced ? 'replaced' : 'added'} {formatDate(c.changedAt)}
                      {' · '}
                      {c.lastUsedAt ? `last used ${formatDate(c.lastUsedAt)}` : 'not used yet'}
                    </Typography>
                  )}
                </TableCell>
                <TableCell align="right">
                  <Stack direction="row" gap={1} justifyContent="flex-end">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => edit(p)}
                      aria-label={`${c ? 'Replace' : 'Connect'} ${p.name}`}
                    >
                      {c ? 'Replace' : 'Connect'}
                    </Button>
                    {c && (
                      <Button
                        size="small"
                        color="error"
                        onClick={() => setRemoving(p)}
                        aria-label={`Remove ${p.name}`}
                      >
                        Remove
                      </Button>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      {editing && (
        <CredentialDialog
          key={editing.key}
          provider={editing}
          ownerText={ownerText}
          current={stored.get(editing.key)}
          pending={pending}
          error={saveError}
          onSave={(body) => void save(body)}
          onCancel={() => setEditing(null)}
        />
      )}
      <Dialog
        open={!!removing}
        onClose={pending ? undefined : () => setRemoving(null)}
        aria-labelledby="remove-credential-title"
      >
        <DialogTitle id="remove-credential-title">
          Remove {ownerText} {removing?.name} credential?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Sessions that need it fall back to the next one in line (yours, then the epic&apos;s
            org&apos;s, then the host default), or start without it.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRemoving(null)} disabled={pending}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => void remove()}
            disabled={pending}
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>
    </SectionPanel>
  )
}
