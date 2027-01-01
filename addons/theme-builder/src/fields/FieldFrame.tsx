import React, { useEffect, useRef } from 'react'
import { getValue, isLinked, pathKey, resetValue, setLinked, setValue } from '../draft'
import type { Draft, Mode, Path } from '../draft'
import { UsedBy } from '../usage'
import type { JsonValue } from '../../../../src/theme/definition'

/** What every field of the kit receives. */
export interface FieldProps {
  draft: Draft
  mode: Mode
  edit: (edit: (draft: Draft) => Draft) => void
  /** Where the value lives in a mode's patch, e.g. `['mui', 'shape', 'borderRadius']`. */
  path: Path
  label: string
  /** The base theme's value for this mode, shown while the draft has none. */
  base?: JsonValue
  /** Hide the light / dark link switch (for values that exist in one mode only). */
  noLink?: boolean
  /** The path a tab jump named: the field at this path scrolls into view and takes focus. */
  focus?: Path
}

/** The value a field shows, whether the draft changed it, and whether it is linked. */
export const fieldState = ({
  draft,
  mode,
  path,
  base,
}: Pick<FieldProps, 'draft' | 'mode' | 'path' | 'base'>) => {
  const patched = getValue(draft, mode, path)
  return {
    value: patched === undefined ? base : patched,
    changed: patched !== undefined,
    linked: isLinked(draft, path),
  }
}

/** Write one value of a field as one edit. */
export const writeField = (props: FieldProps, value: JsonValue) =>
  props.edit((d) => setValue(d, props.mode, props.path, value))

/** The label, the "changed" marker with its reset, the link switch, and the input. */
export const FieldFrame = (props: FieldProps & { children: React.ReactNode }) => {
  const { mode, edit, path, label, noLink, children } = props
  const { changed, linked } = fieldState(props)
  const id = pathKey(path)
  const ref = useRef<HTMLDivElement>(null)
  const focused = props.focus !== undefined && pathKey(props.focus) === id
  useEffect(() => {
    if (!focused || !ref.current) return
    ref.current.scrollIntoView?.({ block: 'center' })
    ref.current.querySelector<HTMLElement>('input[type="text"], input:not([type])')?.focus()
  }, [focused, props.focus])
  return (
    <div
      ref={ref}
      data-focused={focused || undefined}
      data-testid={`field-${id}`}
      style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}
    >
      <span style={{ minWidth: 140 }}>{label}</span>
      {children}
      {changed && (
        <>
          <span role="img" aria-label={`${label} changed`} title="Changed from the base theme">
            ●
          </span>
          <button
            type="button"
            aria-label={`Reset ${label}`}
            onClick={() => edit((d) => resetValue(d, mode, path))}
          >
            Reset
          </button>
        </>
      )}
      <UsedBy path={path} />
      {!noLink && (
        <label>
          <input
            type="checkbox"
            aria-label={`Link ${label} in light and dark`}
            checked={linked}
            onChange={(e) => edit((d) => setLinked(d, path, e.target.checked, mode))}
          />{' '}
          Link
        </label>
      )}
    </div>
  )
}
