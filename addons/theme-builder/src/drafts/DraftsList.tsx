import React, { useState } from 'react'
import type { DraftRecord } from './drafts'

export interface DraftsListProps {
  records: DraftRecord[]
  /** Id of the draft being edited now. */
  currentId: string
  onOpen: (id: string) => void
  onDuplicate: (id: string) => void
  onRename: (id: string, name: string) => void
  onDelete: (id: string) => void
}

const formatTime = (ms: number) => new Date(ms).toLocaleString()

/** The drafts saved in this browser, with open, duplicate, rename and delete on each. */
export const DraftsList = ({
  records,
  currentId,
  onOpen,
  onDuplicate,
  onRename,
  onDelete,
}: DraftsListProps) => {
  const [renaming, setRenaming] = useState<string | null>(null)
  const [name, setName] = useState('')
  if (records.length === 0) return <p>No saved drafts yet.</p>
  return (
    <ul aria-label="Drafts" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {records.map(({ draft, updatedAt }) => (
        <li key={draft.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: 4 }}>
          {renaming === draft.id ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                onRename(draft.id, name)
                setRenaming(null)
              }}
            >
              <input
                aria-label="Draft name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <button type="submit">Save name</button>
              <button type="button" onClick={() => setRenaming(null)}>
                Cancel
              </button>
            </form>
          ) : (
            <>
              <strong>{draft.name}</strong>
              {draft.id === currentId && <em>(open)</em>}
              <span>
                {draft.id} · on {draft.base} · <time>{formatTime(updatedAt)}</time>
              </span>
              <button
                type="button"
                disabled={draft.id === currentId}
                onClick={() => onOpen(draft.id)}
              >
                Open
              </button>
              <button type="button" onClick={() => onDuplicate(draft.id)}>
                Duplicate
              </button>
              <button
                type="button"
                onClick={() => {
                  setName(draft.name)
                  setRenaming(draft.id)
                }}
              >
                Rename
              </button>
              <button type="button" onClick={() => onDelete(draft.id)}>
                Delete
              </button>
            </>
          )}
        </li>
      ))}
    </ul>
  )
}
