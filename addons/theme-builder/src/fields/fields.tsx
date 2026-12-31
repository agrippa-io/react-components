import React, { useState } from 'react'
import { parseColour, toHex, toPickerValue, toRgbString } from './colour'
import { FieldFrame, fieldState, writeField } from './FieldFrame'
import type { FieldProps } from './FieldFrame'

const text = (v: unknown): string => (typeof v === 'string' ? v : '')

/** Colour: native picker, a hex or rgb text input (kept as typed until valid), and swatches of the theme. */
export const ColourField = (props: FieldProps & { swatches?: string[] }) => {
  const { label, swatches = [] } = props
  const value = text(fieldState(props).value)
  const [draftText, setDraftText] = useState<string | null>(null)
  const parsed = parseColour(draftText ?? value)
  const invalid = draftText !== null && !parsed
  const commit = (v: string) => {
    setDraftText(null)
    writeField(props, v)
  }
  return (
    <FieldFrame {...props}>
      <input
        type="color"
        aria-label={`${label} picker`}
        value={toPickerValue(value)}
        onChange={(e) => commit(e.target.value)}
      />
      <input
        type="text"
        aria-label={`${label} value`}
        aria-invalid={invalid}
        value={draftText ?? value}
        onChange={(e) => {
          const next = e.target.value
          if (parseColour(next)) commit(next.trim())
          else setDraftText(next)
        }}
        onBlur={() => setDraftText(null)}
      />
      {parsed && (
        <>
          <button
            type="button"
            aria-label={`${label} as hex`}
            onClick={() => commit(toHex(parsed))}
          >
            hex
          </button>
          <button
            type="button"
            aria-label={`${label} as rgb`}
            onClick={() => commit(toRgbString(parsed))}
          >
            rgb
          </button>
        </>
      )}
      {swatches.map((s) => (
        <button
          key={s}
          type="button"
          aria-label={`Use ${s} for ${label}`}
          title={s}
          style={{ width: 18, height: 18, background: s, border: '1px solid #8888' }}
          onClick={() => commit(s)}
        />
      ))}
    </FieldFrame>
  )
}

/** A number with a unit (`16px`, `1.5rem`, or a bare number when `units` has `''`). */
export const NumberField = (props: FieldProps & { units?: string[]; step?: number }) => {
  const { label, units = ['px', 'rem', 'em', '%', ''], step = 1 } = props
  const raw = fieldState(props).value
  const match = typeof raw === 'string' ? /^(-?\d*\.?\d+)([a-z%]*)$/i.exec(raw) : null
  const num = typeof raw === 'number' ? raw : match ? Number(match[1]) : ''
  const unit = typeof raw === 'number' ? '' : match ? match[2] : units[0]
  const write = (n: string, u: string) => {
    if (n === '' || Number.isNaN(Number(n))) return
    writeField(props, u === '' ? Number(n) : `${Number(n)}${u}`)
  }
  return (
    <FieldFrame {...props}>
      <input
        type="number"
        aria-label={`${label} value`}
        step={step}
        value={num}
        onChange={(e) => write(e.target.value, unit)}
      />
      <select
        aria-label={`${label} unit`}
        value={unit}
        onChange={(e) => write(String(num), e.target.value)}
      >
        {units.map((u) => (
          <option key={u} value={u}>
            {u === '' ? 'none' : u}
          </option>
        ))}
      </select>
    </FieldFrame>
  )
}

/** A font stack: the comma-separated families, written as one string. */
export const FontStackField = (props: FieldProps & { suggestions?: string[] }) => {
  const { label, suggestions = [] } = props
  const value = text(fieldState(props).value)
  const listId = `${props.path.join('.')}-fonts`
  return (
    <FieldFrame {...props}>
      <input
        type="text"
        aria-label={`${label} stack`}
        list={suggestions.length ? listId : undefined}
        value={value}
        onChange={(e) => writeField(props, e.target.value)}
      />
      {suggestions.length > 0 && (
        <datalist id={listId}>
          {suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      )}
    </FieldFrame>
  )
}

/** One of a fixed set of values. */
export const SelectField = (props: FieldProps & { options: string[]; parse?: 'number' }) => {
  const { label, options, parse } = props
  return (
    <FieldFrame {...props}>
      <select
        aria-label={label}
        value={String(fieldState(props).value ?? '')}
        onChange={(e) =>
          writeField(props, parse === 'number' ? Number(e.target.value) : e.target.value)
        }
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </FieldFrame>
  )
}
