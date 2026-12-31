import React, { useEffect, useRef, useState } from 'react'
import type { EditorProps } from '../Panel'
import { parseRaw, printRaw } from './raw'
import type { RawIssue, RawView } from './raw'

/**
 * The Raw JSON tab: the whole resolved definition or the patch as editable text. A valid
 * edit is applied as one undo step; an invalid one is listed by path and the draft (and so
 * the story) keeps the last good value.
 */
export const RawJson = ({ draft, edit }: EditorProps) => {
  const [view, setView] = useState<RawView>('definition')
  const printed = printRaw(draft, view)
  const [text, setText] = useState(printed)
  const [issues, setIssues] = useState<RawIssue[]>([])
  const shown = useRef(printed)

  // The draft changed elsewhere (undo, another editor, the other view): show it.
  useEffect(() => {
    if (printed !== shown.current) {
      shown.current = printed
      setText(printed)
      setIssues([])
    }
  }, [printed])

  const change = (next: string) => {
    setText(next)
    const result = parseRaw(next, view)
    if (result.ok) {
      setIssues([])
      edit(result.edit)
      // Remember what the applied text prints as, so the effect above leaves the caret alone.
      shown.current = printRaw(result.edit(draft), view)
    } else setIssues(result.issues)
  }

  return (
    <div data-testid="theme-builder-raw">
      <div role="group" aria-label="Raw view">
        {(['definition', 'patch'] as const).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
            {v === 'definition' ? 'Definition' : 'Patch'}
          </button>
        ))}
      </div>
      <textarea
        aria-label="Raw JSON"
        aria-invalid={issues.length > 0}
        spellCheck={false}
        rows={24}
        style={{ width: '100%', fontFamily: 'monospace' }}
        value={text}
        onChange={(e) => change(e.target.value)}
      />
      {issues.length > 0 && (
        <ul role="alert" aria-label="Problems">
          {issues.map((i, n) => (
            <li key={n}>
              <code>{i.path}</code>: {i.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
