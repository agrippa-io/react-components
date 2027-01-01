import React, { useRef, useState } from 'react'
import type { Draft } from '../draft'
import type { RawIssue } from '../raw'
import { exportTokensFile, importTokens } from '../interchange'
import type { TokenFormat } from '../interchange'
import { exportFile, importJson } from './transfer'
import type { ExportFormat, ExportedFile } from './transfer'

/** Hands a file to the browser as a download. */
export const download = (file: ExportedFile): void => {
  const url = URL.createObjectURL(new Blob([file.text], { type: file.mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = file.filename
  a.click()
  URL.revokeObjectURL(url)
}

/** The text of a file; a file that cannot be read comes back as `null`, which the import lists as a problem. */
const readText = (file: File): Promise<string> =>
  new Promise((resolve) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result))
    reader.readAsText(file)
  })

export interface TransferBarProps {
  draft: Draft
  bases: string[]
  /** Replace the draft with an imported one (one undo step). */
  load: (draft: Draft) => void
  /** Where an export goes; the browser download by default. */
  save?: (file: ExportedFile) => void
}

/** Export the draft as JSON or TypeScript; import a JSON definition as the draft, listing what is wrong with it. */
export const TransferBar = ({ draft, bases, load, save = download }: TransferBarProps) => {
  const input = useRef<HTMLInputElement>(null)
  const tokens = useRef<HTMLInputElement>(null)
  const [issues, setIssues] = useState<RawIssue[]>([])

  const exportAs = (format: ExportFormat) => save(exportFile(draft, format))

  const tokensAs = (format: TokenFormat) => save(exportTokensFile(draft, format))

  const onTokens = async (file: File | undefined) => {
    if (!file) return
    const result = importTokens(await readText(file), draft)
    if (result.ok) {
      setIssues([])
      load(result.draft)
    } else setIssues(result.issues)
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    const result = importJson(await readText(file), bases, draft.base)
    if (result.ok) {
      setIssues([])
      load(result.draft)
    } else setIssues(result.issues)
  }

  return (
    <div role="group" aria-label="Import and export" data-testid="theme-builder-transfer">
      <button type="button" onClick={() => exportAs('json')}>
        Export JSON
      </button>
      <button type="button" onClick={() => exportAs('ts')}>
        Export TypeScript
      </button>
      <button type="button" onClick={() => input.current?.click()}>
        Import JSON
      </button>
      <button type="button" onClick={() => tokensAs('dtcg')}>
        Export W3C tokens
      </button>
      <button type="button" onClick={() => tokensAs('figma')}>
        Export Figma variables
      </button>
      <button type="button" onClick={() => tokens.current?.click()}>
        Import tokens
      </button>
      <input
        ref={tokens}
        type="file"
        accept="application/json,.json"
        aria-label="Import tokens file"
        hidden
        onChange={(e) => {
          void onTokens(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        aria-label="Import file"
        hidden
        onChange={(e) => {
          void onFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {issues.length > 0 && (
        <ul role="alert" aria-label="Import problems">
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
