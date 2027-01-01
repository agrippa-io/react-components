import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SaveToRepo } from './SaveToRepo'

const def = { id: 'agrippa', name: 'A', modes: { light: {}, dark: {} } } as any

describe('SaveToRepo', () => {
  it('shows the file written and the diff summary', async () => {
    const save = vi
      .fn()
      .mockResolvedValue({ ok: true, file: 'src/themes/x.json', created: true, diff: 'new file' })
    render(<SaveToRepo definition={def} save={save} />)
    fireEvent.click(screen.getByRole('button', { name: 'Save to repo' }))
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Created src/themes/x.json · new file',
    )
    expect(save).toHaveBeenCalledWith(def, false)
  })

  it('says Updated for an existing file', async () => {
    const save = vi.fn().mockResolvedValue({ ok: true, file: 'f', created: false, diff: 'd' })
    render(<SaveToRepo definition={def} save={save} />)
    fireEvent.click(screen.getByRole('button', { name: 'Save to repo' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Updated f')
  })

  it('shows the error', async () => {
    const save = vi.fn().mockResolvedValue({ ok: false, error: 'bad id' })
    render(<SaveToRepo definition={def} save={save} />)
    fireEvent.click(screen.getByRole('button', { name: 'Save to repo' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('bad id')
  })

  it('asks before overwriting a theme the apps use, then saves with confirm, or cancels', async () => {
    const save = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, confirm: { apps: ['react-docs', 'react-flags'] } })
      .mockResolvedValueOnce({ ok: false, confirm: { apps: ['react-docs'] } })
      .mockResolvedValueOnce({ ok: true, file: 'f', created: false, diff: 'd' })
    render(<SaveToRepo definition={def} save={save} />)
    fireEvent.click(screen.getByRole('button', { name: 'Save to repo' }))
    expect(await screen.findByRole('alertdialog')).toHaveTextContent('react-docs, react-flags')
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Save to repo' }))
    await screen.findByRole('alertdialog')
    fireEvent.click(screen.getByRole('button', { name: 'Save anyway' }))
    await waitFor(() => expect(screen.getByRole('status')).toBeTruthy())
    expect(save).toHaveBeenLastCalledWith(def, true)
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })
})
