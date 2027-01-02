import React, { useId } from 'react'
import {
  Alert,
  Button,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
} from '@mui/material'

import type { HandBackFieldItem } from '../../types/groupC'

export interface HandBackFormProps {
  fields: HandBackFieldItem[]
  values: Record<string, string>
  errors: Record<string, string>
  onChange: (name: string, value: string) => void
  /** Draws the Hand back button (only the guide's last hand-back block has it). */
  submit: { onSubmit: () => void; pending: boolean; error: string | null } | null
  disabled: boolean
}

/**
 * The hand-back fields (D14: names, ids, URLs, fingerprints and choices, never
 * a secret). A `choice` is a radio group, the rest a text field; each shows
 * its refusal under it. GuideRunner owns the values and checks them.
 */
export function HandBackForm({
  fields,
  values,
  errors,
  onChange,
  submit,
  disabled,
}: HandBackFormProps) {
  return (
    <Stack
      component="form"
      gap={1.5}
      aria-label="Hand back"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        submit?.onSubmit()
      }}
    >
      {fields.map((f) => (
        <Field
          key={f.name}
          field={f}
          value={values[f.name] ?? ''}
          error={errors[f.name]}
          onChange={(v) => onChange(f.name, v)}
          disabled={disabled}
        />
      ))}
      {submit && (
        <>
          {submit.error && <Alert severity="error">{submit.error}</Alert>}
          <Stack direction="row">
            <Button type="submit" variant="contained" disabled={disabled || submit.pending}>
              {submit.pending ? 'Handing back…' : 'Hand back and finish the step'}
            </Button>
          </Stack>
        </>
      )}
    </Stack>
  )
}

function Field({
  field: f,
  value,
  error,
  onChange,
  disabled,
}: {
  field: HandBackFieldItem
  value: string
  error: string | undefined
  onChange: (v: string) => void
  disabled: boolean
}) {
  const label = useId()
  const help = error ?? f.description
  if (f.kind === 'choice') {
    return (
      <FormControl error={Boolean(error)} required={f.required} disabled={disabled}>
        <FormLabel id={label}>{f.label}</FormLabel>
        <RadioGroup
          aria-labelledby={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {(f.options ?? []).map((o) => (
            <FormControlLabel
              key={o.value}
              value={o.value}
              control={<Radio size="small" />}
              label={o.label}
            />
          ))}
        </RadioGroup>
        {help && <FormHelperText>{help}</FormHelperText>}
      </FormControl>
    )
  }
  return (
    <TextField
      label={f.label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={f.required}
      disabled={disabled}
      size="small"
      error={Boolean(error)}
      helperText={help}
      autoComplete="off"
      spellCheck={false}
      multiline={f.kind === 'text'}
      sx={{ maxWidth: '64ch' }}
    />
  )
}
