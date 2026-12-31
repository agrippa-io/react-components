import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { vi } from 'vitest'

import { CopyableCode } from './CopyableCode'

describe('CopyableCode', () => {
  it('copies the code and confirms', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })
    render(<CopyableCode code="npm i x" label="Install" />)
    expect(screen.getByRole('region', { name: 'Install' })).toHaveTextContent('npm i x')
    fireEvent.click(screen.getByRole('button', { name: 'Copy Install' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('npm i x'))
  })

  it('does not throw when the clipboard is refused', async () => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('no')) },
    })
    render(<CopyableCode code="x" label="Cmd" />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy Cmd' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copy Cmd' })).toBeTruthy())
  })
})
