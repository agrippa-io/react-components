import React, { useState, type KeyboardEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material'

import { AppLink } from '../../../components/atoms/AppLink'
import { SourceChip } from '../../../components/atoms/SourceChip'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import type { ThemeTokens } from '../../../theme/definition'
import type {
  SettingEntryItem,
  SettingRefusalModel,
  SettingRowProps,
  TrackerJsonValue,
} from '../../types/groupC'
import {
  PERSON_CATEGORIES,
  PERSON_ONLY_FIXED,
  formatCeiling,
  formatSettingValue,
  parseSettingInput,
  personOnlyList,
  settingControl,
  settingInputText,
  settingOrigin,
  sourceLabel,
  togglePersonOnly,
  type SettingControl,
} from './settingControls'

export type { SettingRowProps }

const tokens = (t: unknown) => (t as { tokens?: ThemeTokens }).tokens

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

/** The hover text and label of the "where it comes from" chip. */
function sourceChipProps(
  origin: 'here' | 'inherited' | 'default',
  source: string,
  stored: SettingEntryItem['stored'],
) {
  const label =
    origin === 'here' ? 'set here' : origin === 'inherited' ? `from ${source}` : 'default'
  const title =
    origin === 'here'
      ? stored
        ? `Set here by ${stored.updatedBy}, ${formatDateTime(stored.updatedAt)}`
        : 'Set here'
      : origin === 'inherited'
        ? `Inherited from ${source}`
        : 'The registry default: nothing sets it'
  return { origin, label, title }
}

/** A plan limit held the value down. Starting more is held; nothing running is cut. */
function LimitNotice({ refusal }: { refusal: SettingRefusalModel }) {
  const { limit, max, current, currentPlan, liftedBy } = refusal
  const used = current === undefined ? '' : ` (${current} used)`
  return (
    <Alert severity="warning" data-testid="plan-limit">
      Your {currentPlan} plan allows {max} {limit}
      {used}. New ones are on hold; everything running carries on.
      {liftedBy
        ? ` ${liftedBy.name} lifts this limit.`
        : ' This is the highest plan; contact us for more.'}{' '}
      Ask an owner of your organization to upgrade.
    </Alert>
  )
}

/** A typed field committed on Enter or blur; Escape puts the value back. */
function SettingField({
  entry,
  control,
  disabled,
  onCommit,
}: {
  entry: SettingEntryItem
  control: Exclude<SettingControl, { kind: 'switch' } | { kind: 'select' } | { kind: 'categories' }>
  disabled: boolean
  onCommit: (value: TrackerJsonValue) => void
}) {
  const initial = settingInputText(control, entry.value)
  const [text, setText] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const commit = () => {
    if (text.trim() === initial) return setError(null)
    const parsed = parseSettingInput(control, text)
    if (!parsed.ok) return setError(parsed.error)
    setError(null)
    onCommit(parsed.value)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commit()
    if (e.key === 'Escape') {
      setText(initial)
      setError(null)
    }
  }
  const nullable = (control.kind === 'number' || control.kind === 'duration') && control.nullable
  return (
    <TextField
      size="small"
      value={text}
      disabled={disabled}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={onKeyDown}
      error={!!error}
      helperText={error ?? undefined}
      placeholder={nullable ? formatSettingValue(control, null) : undefined}
      inputProps={{
        'aria-label': entry.key,
        inputMode: control.kind === 'number' ? 'decimal' : undefined,
      }}
      sx={{ width: 180 }}
    />
  )
}

/**
 * One setting: its key and description, a control for its type (switch, select or a field
 * committed on Enter / blur), where its value comes from, and Reset when this scope overrides
 * it. A key that can't be set at this scope (global-only ones below global) is read-only,
 * pointing to the tracker-wide settings. Controlled: the host writes the value.
 */
export function SettingRow({
  entry,
  view,
  onSet,
  onUnset,
  pending = false,
  label,
  disabled: readOnly = false,
  globalSettingsHref,
  className,
}: SettingRowProps) {
  const control = settingControl(entry)
  const origin = settingOrigin(entry, view)
  const disabled = readOnly || pending || !entry.settable
  const set = (value: TrackerJsonValue) => onSet(entry.key, value)
  let input
  if (control.kind === 'switch') {
    input = (
      <Switch
        checked={entry.value === true}
        disabled={disabled}
        onChange={(e) => set(e.target.checked)}
        inputProps={{ 'aria-label': entry.key }}
      />
    )
  } else if (control.kind === 'select') {
    input = (
      <TextField
        select
        size="small"
        value={String(entry.value)}
        disabled={disabled}
        onChange={(e) => set(e.target.value)}
        SelectProps={{ native: true }}
        inputProps={{ 'aria-label': entry.key }}
        sx={{ width: 180 }}
      >
        {control.options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </TextField>
    )
  } else if (control.kind === 'categories') {
    const listed = personOnlyList(entry.value)
    input = (
      <FormGroup aria-label={entry.key} sx={{ maxWidth: 260 }}>
        {PERSON_CATEGORIES.map((c) => {
          const fixed = PERSON_ONLY_FIXED.includes(c.key)
          return (
            <FormControlLabel
              key={c.key}
              disabled={disabled || fixed}
              title={fixed ? `${c.label} always needs a person (${c.covers})` : c.covers}
              control={
                <Checkbox
                  size="small"
                  checked={listed.includes(c.key)}
                  onChange={(e) => set(togglePersonOnly(entry.value, c.key, e.target.checked))}
                />
              }
              label={<Typography variant="body2">{c.label}</Typography>}
            />
          )
        })}
      </FormGroup>
    )
  } else {
    // Keyed by the value, so a write (here or elsewhere) resets the draft.
    input = (
      <SettingField
        key={JSON.stringify(entry.value)}
        entry={entry}
        control={control}
        disabled={disabled}
        onCommit={set}
      />
    )
  }
  return (
    <Box
      data-testid={`setting-${entry.key}`}
      aria-label={entry.key}
      role="group"
      className={className}
      sx={(t) => ({
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) auto' },
        gap: 1.5,
        alignItems: 'center',
        py: 1.25,
        borderTop: `1px solid ${tokens(t)?.line?.default ?? t.palette.divider}`,
      })}
    >
      <Stack gap={0.25} sx={{ minWidth: 0 }}>
        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
          <Typography
            component="span"
            title={entry.key}
            sx={(t) => ({
              fontFamily: label ? undefined : tokens(t)?.font?.mono,
              fontWeight: 600,
              fontSize: 14,
            })}
          >
            {label ?? entry.key}
          </Typography>
          <SourceChip {...sourceChipProps(origin, sourceLabel(entry, view), entry.stored)} />
        </Stack>
        <Typography variant="caption" color="text.secondary">
          <InlineMarkdown source={entry.description} />
        </Typography>
        {origin !== 'default' && (
          <Typography variant="caption" color="text.secondary">
            Default {formatSettingValue(control, entry.default)}
          </Typography>
        )}
        {entry.ceiling && (
          <Typography variant="caption" color="text.secondary" data-testid="setting-ceiling">
            Ceiling set for your organisation: {formatCeiling(control, entry.ceiling)}
          </Typography>
        )}
        {entry.clamped && (
          <Typography
            variant="caption"
            data-testid="setting-clamped"
            sx={(t) => ({ color: tokens(t)?.status?.review?.main ?? t.palette.warning.main })}
          >
            Clamped by the ceiling: {formatSettingValue(control, entry.clamped.from)} is set,{' '}
            {formatSettingValue(control, entry.value)} applies
          </Typography>
        )}
        {entry.refusal && <LimitNotice refusal={entry.refusal} />}
        {!entry.settable && (
          <Typography variant="caption" color="text.secondary">
            Set at {entry.scopes.join(' / ')} scope only
            {globalSettingsHref && view.scope !== 'global' && entry.scopes.includes('global') && (
              <>
                : change it in <AppLink to={globalSettingsHref}>Settings</AppLink>
              </>
            )}
          </Typography>
        )}
      </Stack>
      <Stack
        direction="row"
        gap={1}
        alignItems="center"
        justifyContent={{ xs: 'flex-start', sm: 'flex-end' }}
      >
        {input}
        {entry.stored && entry.settable && (
          <Button
            size="small"
            disabled={readOnly || pending}
            onClick={() => onUnset(entry.key)}
            aria-label={`Reset ${entry.key}`}
            title="Drop this scope's override"
          >
            Reset
          </Button>
        )}
      </Stack>
    </Box>
  )
}
