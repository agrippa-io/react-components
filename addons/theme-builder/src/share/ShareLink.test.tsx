import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createDraft } from '../draft'
import { deflateRawSync, inflateRawSync } from 'node:zlib'
import { ShareLink } from './ShareLink'

const nodeCodec = {
  deflate: async (b: Uint8Array) => new Uint8Array(deflateRawSync(b)),
  inflate: async (b: Uint8Array) => new Uint8Array(inflateRawSync(b)),
}

const draft = createDraft({ id: 'mine', name: 'Mine', base: 'agrippa' })
const location = { origin: 'https://x.io', pathname: '/', search: '' }

describe('ShareLink', () => {
  it('shows and copies the link', async () => {
    const copy = vi.fn().mockResolvedValue(undefined)
    render(<ShareLink draft={draft} location={location} copy={copy} />)
    fireEvent.click(screen.getByText('Share'))
    const input = (await screen.findByLabelText('Share link')) as HTMLInputElement
    expect(input.value).toContain('https://x.io/#theme-draft=')
    await waitFor(() => expect(screen.getByRole('status')).toBeTruthy())
    expect(copy).toHaveBeenCalledWith(input.value)
  })

  it('still shows the link when the clipboard refuses', async () => {
    const copy = vi.fn().mockRejectedValue(new Error('no'))
    render(<ShareLink draft={draft} location={location} copy={copy} />)
    fireEvent.click(screen.getByText('Share'))
    await screen.findByLabelText('Share link')
    expect(screen.queryByRole('status')).toBeNull()
  })
})

describe('ShareLink defaults', () => {
  it('uses the page location and the browser clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    render(<ShareLink draft={draft} codec={nodeCodec} />)
    fireEvent.click(screen.getByText('Share'))
    const input = (await screen.findByLabelText('Share link')) as HTMLInputElement
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(input.value))
    fireEvent.focus(input)
  })
})
