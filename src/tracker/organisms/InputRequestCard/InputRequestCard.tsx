import React, { useState } from 'react'
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import { DeniedNote } from '../../../components/atoms/DeniedNote'
import { TonePill } from '../../../components/atoms/TonePill'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { formatDateTime } from '../../format'
import { PILL_SX, TrackerLink, monoFont } from '../../molecules/shared'
import type { InputRequestCardProps, InputRequestItem } from '../../types'
import {
  INPUT_KIND,
  INPUT_STATE,
  SENDS_DRAFT,
  answerBody,
  draftAnswer,
  formatCountdown,
  initialDraft,
  toggle,
  type InputDraft,
} from '../inputLogic'
import { useTick } from '../useTick'
import { ContextBlock } from './ContextBlock'

/** Epic › stage › step, each linking to its page. */
function ScopeBreadcrumb({ request: r }: { request: InputRequestItem }) {
  const mono = { fontFamily: monoFont, fontSize: 13 }
  const { epicKey, epicHref, sliceKey, stageHref, itemKey, stepHref } = r.scope
  return (
    <Breadcrumbs aria-label="Scope" sx={{ fontSize: 13 }}>
      <TrackerLink to={epicHref} sx={mono}>
        {epicKey}
      </TrackerLink>
      {sliceKey && stageHref && (
        <TrackerLink to={stageHref} sx={mono}>
          Stage {sliceKey}
        </TrackerLink>
      )}
      {itemKey && stepHref && (
        <TrackerLink to={stepHref} sx={mono}>
          Step {itemKey}
        </TrackerLink>
      )}
    </Breadcrumbs>
  )
}

/**
 * One input request: its title, context, scope and asking session, and the
 * controls for its kind. `confirm`, `choice` and `approval` answer on a button
 * click; `multi_choice`, `text` and `form` with Send. A request that allows
 * free text gets a note box sent with the answer. An expiry counts down against
 * the provider's clock, and the controls close when it runs out. A closed
 * request shows its answer. `deniedReason` keeps an open request's controls off.
 */
export function InputRequestCard({
  request: r,
  onAnswer,
  pending = false,
  error = null,
  sessionLink,
  deniedReason = null,
  now: nowOverride,
  className,
}: InputRequestCardProps) {
  const [draft, setDraft] = useState<InputDraft>(() => initialDraft(r))
  const open = r.state === 'open'
  const now = useTick(open && r.expiresAt !== null, nowOverride)
  const left = r.expiresAt ? Date.parse(r.expiresAt) - now : null
  const timedOut = left !== null && left <= 0
  const disabled = !!deniedReason || pending || timedOut
  const titleId = `input-${r.id}`
  const send = (answer: Parameters<typeof answerBody>[0], alwaysAllow = false) =>
    onAnswer(answerBody(answer, r.allowFreeText ? draft.note : '', alwaysAllow))
  const set = (patch: Partial<InputDraft>) => setDraft((d) => ({ ...d, ...patch }))
  const { label, tone } = INPUT_STATE[r.state]
  const sendable = draftAnswer(r.kind, draft) !== null

  return (
    <Paper
      component="article"
      data-ui="input-request-card"
      aria-labelledby={titleId}
      data-kind={r.kind}
      className={className}
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.25 }}
    >
      <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
        <TonePill sx={PILL_SX} tone={tone} label={label} />
        <Typography variant="caption" color="text.secondary">
          {INPUT_KIND[r.kind]}
        </Typography>
        {r.blocking && open && <TonePill sx={PILL_SX} tone="blocked" label="Blocking" />}
        {r.urgency === 'high' && open && <TonePill sx={PILL_SX} tone="out" label="Urgent" />}
        {r.requiresPersonLabel && (
          <span title="Only a person may settle this: it never takes a recommended answer">
            <TonePill
              sx={PILL_SX}
              tone="review"
              label={`Needs a person: ${r.requiresPersonLabel}`}
            />
          </span>
        )}
        {open && left !== null && (
          <Typography
            variant="caption"
            role="timer"
            aria-label="Expires in"
            color={timedOut ? 'error' : 'text.secondary'}
            sx={{ ml: 'auto' }}
          >
            {timedOut ? 'Expired' : `Expires in ${formatCountdown(left)}`}
          </Typography>
        )}
      </Stack>
      <Typography id={titleId} variant="h3" component="h3">
        <InlineMarkdown source={r.title} />
      </Typography>
      <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap">
        <ScopeBreadcrumb request={r} />
        {r.sessionId && (
          <Typography variant="caption" color="text.secondary" data-testid="asking-session">
            Asked by{' '}
            {sessionLink ?? (
              <TrackerLink
                to={r.sessionHref ?? '#'}
                title={r.sessionId}
                sx={{ fontFamily: monoFont }}
              >
                session {r.sessionId.slice(0, 8)}
              </TrackerLink>
            )}
          </Typography>
        )}
      </Stack>
      <ContextBlock text={r.context} />
      {r.recommendation && (
        <Typography variant="body2" data-testid="recommendation">
          <strong>Recommended:</strong> {r.recommendation}
        </Typography>
      )}

      {open ? (
        <>
          <Controls request={r} draft={draft} set={set} send={send} disabled={disabled} />
          {r.allowFreeText && (
            <TextField
              label="Note (optional)"
              multiline
              minRows={2}
              size="small"
              value={draft.note}
              disabled={disabled}
              onChange={(e) => set({ note: e.target.value })}
            />
          )}
          {SENDS_DRAFT.includes(r.kind) && (
            <Box>
              <Button
                variant="contained"
                disabled={disabled || !sendable}
                onClick={() => send(draftAnswer(r.kind, draft) as never)}
              >
                Send
              </Button>
            </Box>
          )}
          <DeniedNote reason={deniedReason} />
          {error && <Alert severity="error">{error}</Alert>}
        </>
      ) : (
        <Closed request={r} />
      )}
    </Paper>
  )
}

type ControlsProps = {
  request: InputRequestItem
  draft: InputDraft
  set: (patch: Partial<InputDraft>) => void
  send: (answer: Parameters<typeof answerBody>[0], alwaysAllow?: boolean) => void
  disabled: boolean
}

/** The controls for the request's kind. */
function Controls({ request: r, draft, set, send, disabled }: ControlsProps) {
  switch (r.kind) {
    case 'confirm':
      return (
        <Stack direction="row" gap={1}>
          <Button
            variant={r.defaultValue === false ? 'outlined' : 'contained'}
            disabled={disabled}
            onClick={() => send(true)}
          >
            Yes
          </Button>
          <Button
            variant={r.defaultValue === false ? 'contained' : 'outlined'}
            disabled={disabled}
            onClick={() => send(false)}
          >
            No
          </Button>
        </Stack>
      )
    case 'approval':
      return (
        <Stack direction="row" gap={1} flexWrap="wrap">
          <Button
            variant="contained"
            color="success"
            disabled={disabled}
            onClick={() => send(true)}
          >
            Approve
          </Button>
          <Button variant="outlined" color="error" disabled={disabled} onClick={() => send(false)}>
            Deny
          </Button>
          <Button variant="outlined" disabled={disabled} onClick={() => send(true, true)}>
            Always allow
          </Button>
        </Stack>
      )
    case 'choice':
      return (
        <Stack gap={1} role="group" aria-label="Options">
          {r.options.map((o) => (
            <Button
              key={o.value}
              variant={o.recommended ? 'contained' : 'outlined'}
              disabled={disabled}
              onClick={() => send(o.value)}
              sx={{
                justifyContent: 'flex-start',
                textAlign: 'left',
                textTransform: 'none',
                flexDirection: 'column',
                alignItems: 'flex-start',
              }}
            >
              <span>
                {o.label}
                {o.recommended && <strong> · Recommended</strong>}
              </span>
              {o.description && (
                <Typography component="span" variant="caption" sx={{ opacity: 0.8 }}>
                  {o.description}
                </Typography>
              )}
            </Button>
          ))}
        </Stack>
      )
    case 'multi_choice':
      return (
        <FormGroup aria-label="Options">
          {r.options.map((o) => (
            <FormControlLabel
              key={o.value}
              disabled={disabled}
              control={
                <Checkbox
                  checked={draft.selected.includes(o.value)}
                  onChange={() =>
                    set({
                      selected: toggle(
                        draft.selected,
                        o.value,
                        r.options.map((x) => x.value),
                      ),
                    })
                  }
                />
              }
              label={
                <span>
                  {o.label}
                  {o.recommended && <strong> · Recommended</strong>}
                  {o.description && (
                    <Typography component="span" variant="caption" color="text.secondary">
                      {' '}
                      — {o.description}
                    </Typography>
                  )}
                </span>
              }
            />
          ))}
        </FormGroup>
      )
    case 'text':
      return (
        <TextField
          label="Answer"
          multiline
          minRows={3}
          value={draft.text}
          disabled={disabled}
          onChange={(e) => set({ text: e.target.value })}
        />
      )
    case 'form':
      return (
        <Stack gap={1.5}>
          {r.options.map((o) => (
            <TextField
              key={o.value}
              label={o.label}
              size="small"
              helperText={o.description}
              value={draft.fields[o.value]}
              disabled={disabled}
              onChange={(e) => set({ fields: { ...draft.fields, [o.value]: e.target.value } })}
            />
          ))}
        </Stack>
      )
  }
}

/** A closed request: the answer (or why it closed), who and when. */
function Closed({ request: r }: { request: InputRequestItem }) {
  const answered = r.state === 'answered' || r.state === 'auto_answered'
  return (
    <Box
      sx={(t) => ({
        borderLeft: `3px solid ${t.palette.divider}`,
        pl: 1.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
      })}
    >
      {answered && r.answerText !== null && (
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }} data-testid="answer">
          {r.answerText}
        </Typography>
      )}
      {r.answerNote && (
        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>
          {r.answerNote}
        </Typography>
      )}
      {r.answeredAt && (
        <Typography variant="caption" color="text.secondary">
          {INPUT_STATE[r.state].label}
          {r.answeredBy ? ` by ${r.answeredBy}` : ''} · {formatDateTime(r.answeredAt)}
        </Typography>
      )}
    </Box>
  )
}
