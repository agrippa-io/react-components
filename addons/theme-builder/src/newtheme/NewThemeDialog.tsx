import React, { useState } from 'react'
import { slugify, startNewTheme, validateNewTheme } from './newTheme'
import type { NewThemeContext, NewThemeKind } from './newTheme'
import type { Draft } from '../draft'

export interface NewThemeDialogProps extends NewThemeContext {
  /** Ids of the themes to build on. */
  bases: string[]
  initialBase?: string
  onStart: (draft: Draft) => void
  onCancel: () => void
}

/** "New from…": pick a base, name and id (unique), and whether to extend or copy. */
export const NewThemeDialog = ({
  bases,
  initialBase,
  existingIds,
  resolveMode,
  onStart,
  onCancel,
}: NewThemeDialogProps) => {
  const [base, setBase] = useState(initialBase ?? bases[0])
  const [name, setName] = useState('')
  const [id, setId] = useState('')
  const [idEdited, setIdEdited] = useState(false)
  const [kind, setKind] = useState<NewThemeKind>('extend')
  const input = { base, name, id, kind }
  const errors = validateNewTheme(input, existingIds)
  const invalid = Object.keys(errors).length > 0

  return (
    <form
      role="dialog"
      aria-label="New theme"
      onSubmit={(e) => {
        e.preventDefault()
        if (!invalid) onStart(startNewTheme(input, { existingIds, resolveMode }))
      }}
    >
      <label>
        New from{' '}
        <select aria-label="New from" value={base} onChange={(e) => setBase(e.target.value)}>
          {bases.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </label>
      <label>
        Name{' '}
        <input
          aria-label="Name"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (!idEdited) setId(slugify(e.target.value))
          }}
        />
      </label>
      <label>
        Id{' '}
        <input
          aria-label="Id"
          value={id}
          onChange={(e) => {
            setId(e.target.value)
            setIdEdited(true)
          }}
        />
      </label>
      {id !== '' && errors.id && <span role="alert">{errors.id}</span>}
      <div role="radiogroup" aria-label="Start as">
        <label>
          <input
            type="radio"
            name="kind"
            checked={kind === 'extend'}
            onChange={() => setKind('extend')}
          />{' '}
          Extend the base (empty draft)
        </label>
        <label>
          <input
            type="radio"
            name="kind"
            checked={kind === 'copy'}
            onChange={() => setKind('copy')}
          />{' '}
          Full copy
        </label>
      </div>
      <button type="submit" disabled={invalid}>
        Start
      </button>
      <button type="button" onClick={onCancel}>
        Cancel
      </button>
    </form>
  )
}
