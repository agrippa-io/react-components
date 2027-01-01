import { describe, expect, it } from 'vitest'
import { deflateRawSync, inflateRawSync } from 'node:zlib'
import { createDraft } from '../draft'
import { decodeDraft, draftFromHash, encodeDraft, hashPayload, shareUrl } from './share'
import type { Codec } from './share'

const codec: Codec = {
  deflate: async (b) => new Uint8Array(deflateRawSync(b)),
  inflate: async (b) => new Uint8Array(inflateRawSync(b)),
}
const draft = { ...createDraft({ id: 'mine', name: 'Mine é', base: 'agrippa' }) }

describe('share link', () => {
  it('round-trips a draft, unicode included', async () => {
    expect(await decodeDraft(await encodeDraft(draft, codec), codec)).toEqual(draft)
  })

  it('encodes URL-safe text', async () => {
    expect(await encodeDraft(draft, codec)).toMatch(/^[A-Za-z0-9_-]+$/)
  })

  it('reads the draft from a full share URL hash', async () => {
    const url = await shareUrl(
      draft,
      { origin: 'https://x.io', pathname: '/', search: '?path=/a' },
      codec,
    )
    expect(url.startsWith('https://x.io/?path=/a#theme-draft=')).toBe(true)
    expect(await draftFromHash(url.slice(url.indexOf('#')), new Set(), codec)).toEqual(draft)
  })

  it('finds the payload among other hash parts and ignores a hash without one', () => {
    expect(hashPayload('#a=1&theme-draft=abc')).toBe('abc')
    expect(hashPayload('#other')).toBeUndefined()
    expect(hashPayload('')).toBeUndefined()
  })

  it('gives a taken id a copy id so the reader’s own draft is kept', async () => {
    const text = await encodeDraft(draft, codec)
    const loaded = await draftFromHash(
      `#theme-draft=${text}`,
      new Set(['mine', 'mine-copy']),
      codec,
    )
    expect(loaded?.id).toBe('mine-copy-2')
  })

  it('returns undefined for corrupt, truncated or wrongly shaped payloads', async () => {
    expect(await decodeDraft('!!!', codec)).toBeUndefined()
    expect(await decodeDraft('AAAA', codec)).toBeUndefined()
    const notDraft = toText(deflateRawSync(Buffer.from('{"a":1}')))
    expect(await decodeDraft(notDraft, codec)).toBeUndefined()
    expect(await draftFromHash('#theme-draft=AAAA', new Set(), codec)).toBeUndefined()
  })

  it('works with the browser codec', async () => {
    expect(await decodeDraft(await encodeDraft(draft))).toEqual(draft)
  })
})

const toText = (b: Buffer) => b.toString('base64url')
