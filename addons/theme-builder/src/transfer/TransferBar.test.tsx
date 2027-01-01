import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createDraft } from '../draft'
import { download, TransferBar } from './TransferBar'

const draft = createDraft({ id: 'a-b', name: 'AB', base: 'agrippa' })
const file = (text: string) => new File([text], 'x.json', { type: 'application/json' })

describe('TransferBar', () => {
  it('exports both formats', () => {
    const save = vi.fn()
    render(<TransferBar draft={draft} bases={['agrippa']} load={vi.fn()} save={save} />)
    fireEvent.click(screen.getByRole('button', { name: 'Export JSON' }))
    fireEvent.click(screen.getByRole('button', { name: 'Export TypeScript' }))
    expect(save.mock.calls.map((c) => c[0].filename)).toEqual(['a-b.json', 'a-b.ts'])
  })

  it('loads a valid import and lists the problems of an invalid one', async () => {
    const load = vi.fn()
    render(<TransferBar draft={draft} bases={['agrippa']} load={load} />)
    const input = screen.getByLabelText('Import file') as HTMLInputElement
    fireEvent.click(screen.getByRole('button', { name: 'Import JSON' }))
    fireEvent.change(input, { target: { files: [file('nope')] } })
    await screen.findByRole('alert')
    expect(load).not.toHaveBeenCalled()
    fireEvent.change(input, {
      target: { files: [file('{"id":"c","name":"C","modes":{"light":{},"dark":{}}}')] },
    })
    await waitFor(() => expect(load).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole('alert')).toBeNull()
    fireEvent.change(input, { target: { files: [] } })
  })

  it('downloads through an anchor', () => {
    URL.createObjectURL = vi.fn(() => 'blob:x')
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    download({ filename: 'f.json', mime: 'application/json', text: '{}' })
    expect(click).toHaveBeenCalled()
    expect(URL.revokeObjectURL).toHaveBeenCalled()
  })

  it('exports tokens and imports them, listing problems', async () => {
    const save = vi.fn()
    const load = vi.fn()
    render(<TransferBar draft={draft} bases={['agrippa']} load={load} save={save} />)
    fireEvent.click(screen.getByRole('button', { name: 'Export W3C tokens' }))
    fireEvent.click(screen.getByRole('button', { name: 'Export Figma variables' }))
    expect(save.mock.calls.map((c) => c[0].filename)).toEqual(['a-b.tokens.json', 'a-b.figma.json'])
    const input = screen.getByLabelText('Import tokens file') as HTMLInputElement
    fireEvent.click(screen.getByRole('button', { name: 'Import tokens' }))
    fireEvent.change(input, { target: { files: [file('nope')] } })
    await screen.findByRole('alert')
    expect(load).not.toHaveBeenCalled()
    fireEvent.change(input, { target: { files: [file(save.mock.calls[0][0].text)] } })
    await waitFor(() => expect(load).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole('alert')).toBeNull()
    fireEvent.change(input, { target: { files: [] } })
  })
})
