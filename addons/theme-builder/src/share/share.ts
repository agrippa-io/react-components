import type { Draft } from '../draft'
import { uniqueId } from '../drafts'

// Share link (theme-builder-1 step 4.4): the draft as deflate-compressed JSON in the URL hash
// (`#theme-draft=<base64url>`). A hash is never sent to a server, so it works on the static,
// deployed Storybook. Nothing here imports Storybook or React; the codec is passed in.

export const HASH_KEY = 'theme-draft'

/** Compress and decompress bytes; the browser's `CompressionStream` in practice. */
export interface Codec {
  deflate: (bytes: Uint8Array) => Promise<Uint8Array>
  inflate: (bytes: Uint8Array) => Promise<Uint8Array>
}

const pipe = async (
  bytes: Uint8Array,
  stream: CompressionStream | DecompressionStream,
): Promise<Uint8Array> => {
  const writer = stream.writable.getWriter()
  // Not awaited: the write settles only once the readable side is drained below.
  void writer.write(bytes as BufferSource).then(() => writer.close())
  const chunks: Uint8Array[] = []
  const reader = stream.readable.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value as Uint8Array)
  }
  const out = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0))
  let at = 0
  for (const c of chunks) {
    out.set(c, at)
    at += c.length
  }
  return out
}

export const browserCodec: Codec = {
  deflate: (b) => pipe(b, new CompressionStream('deflate-raw')),
  inflate: (b) => pipe(b, new DecompressionStream('deflate-raw')),
}

const toBase64Url = (bytes: Uint8Array): string => {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const fromBase64Url = (text: string): Uint8Array => {
  const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

/** The encoded draft, to put after `#theme-draft=`. */
export const encodeDraft = async (draft: Draft, codec: Codec = browserCodec): Promise<string> =>
  toBase64Url(await codec.deflate(new TextEncoder().encode(JSON.stringify(draft))))

const isDraft = (v: unknown): v is Draft => {
  const d = v as Draft | null
  return (
    typeof d === 'object' &&
    d !== null &&
    typeof d.id === 'string' &&
    d.id !== '' &&
    typeof d.name === 'string' &&
    typeof d.base === 'string'
  )
}

/** The draft an encoded text holds, or undefined when it is not one (corrupt, truncated, wrong shape). */
export const decodeDraft = async (
  text: string,
  codec: Codec = browserCodec,
): Promise<Draft | undefined> => {
  try {
    const parsed: unknown = JSON.parse(
      new TextDecoder().decode(await codec.inflate(fromBase64Url(text))),
    )
    return isDraft(parsed) ? parsed : undefined
  } catch {
    return undefined
  }
}

/** The full share URL for a draft: the page's address with the draft as its hash. */
export const shareUrl = async (
  draft: Draft,
  location: { origin: string; pathname: string; search: string },
  codec: Codec = browserCodec,
): Promise<string> =>
  `${location.origin}${location.pathname}${location.search}#${HASH_KEY}=${await encodeDraft(draft, codec)}`

/** The encoded text in a location hash, or undefined when it holds no shared draft. */
export const hashPayload = (hash: string): string | undefined => {
  const match = new RegExp(`(?:^#|&)${HASH_KEY}=([A-Za-z0-9_-]+)`).exec(hash)
  return match?.[1]
}

/**
 * The draft a hash carries, given the ids already kept in this browser. A shared draft never
 * replaces one of the reader's own: a taken id gets `-copy`, `-copy-2`, ...
 */
export const draftFromHash = async (
  hash: string,
  takenIds: ReadonlySet<string>,
  codec: Codec = browserCodec,
): Promise<Draft | undefined> => {
  const payload = hashPayload(hash)
  const draft = payload ? await decodeDraft(payload, codec) : undefined
  if (!draft) return undefined
  return takenIds.has(draft.id) ? { ...draft, id: uniqueId(draft.id, takenIds) } : draft
}
