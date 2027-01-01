import React, { useState } from 'react'
import type { Draft } from '../draft'
import { shareUrl } from './share'
import type { Codec } from './share'

export interface ShareLinkProps {
  draft: Draft
  location?: { origin: string; pathname: string; search: string }
  /** Puts text on the clipboard; defaults to the browser's. */
  copy?: (text: string) => Promise<void>
  codec?: Codec
}

/** "Share" button: builds the link, copies it and shows it so it can be copied by hand. */
export const ShareLink = ({
  draft,
  location = window.location,
  copy = (t) => navigator.clipboard.writeText(t),
  codec,
}: ShareLinkProps) => {
  const [url, setUrl] = useState<string | undefined>()
  const [copied, setCopied] = useState(false)
  return (
    <span>
      <button
        type="button"
        onClick={async () => {
          const next = await shareUrl(draft, location, codec)
          setUrl(next)
          try {
            await copy(next)
            setCopied(true)
          } catch {
            setCopied(false)
          }
        }}
      >
        Share
      </button>
      {url && (
        <>
          <input aria-label="Share link" readOnly value={url} onFocus={(e) => e.target.select()} />
          {copied && <em role="status">Copied</em>}
        </>
      )}
    </span>
  )
}
