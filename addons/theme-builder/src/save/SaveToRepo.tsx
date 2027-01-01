import React, { useState } from 'react'
import type { ThemeDefinition } from '../../../../src/theme/definition'
import type { SaveResult, Saver } from './save'

export interface SaveToRepoProps {
  definition: ThemeDefinition
  save: Saver
}

/** "Save to repo": writes `src/themes/<id>.json`, then shows the file and the git diff summary. */
export const SaveToRepo = ({ definition, save }: SaveToRepoProps) => {
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<SaveResult | null>(null)
  const [asking, setAsking] = useState<string[] | null>(null)

  const run = async (confirm: boolean) => {
    setBusy(true)
    const next = await save(definition, confirm)
    setBusy(false)
    if ('confirm' in next) {
      setAsking(next.confirm.apps)
      return
    }
    setAsking(null)
    setResult(next)
  }

  return (
    <span data-testid="theme-builder-save">
      <button type="button" disabled={busy} onClick={() => run(false)}>
        Save to repo
      </button>
      {asking && (
        <span role="alertdialog" aria-label="Confirm save">
          {' '}
          "{definition.id}" is used by {asking.join(', ')}; their page baselines will change.{' '}
          <button type="button" onClick={() => run(true)}>
            Save anyway
          </button>{' '}
          <button type="button" onClick={() => setAsking(null)}>
            Cancel
          </button>
        </span>
      )}
      {result && 'error' in result && <span role="alert"> {result.error}</span>}
      {result && 'file' in result && (
        <span role="status">
          {' '}
          {result.created ? 'Created' : 'Updated'} {result.file} · {result.diff}
        </span>
      )}
    </span>
  )
}
