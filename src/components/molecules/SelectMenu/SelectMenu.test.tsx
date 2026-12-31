import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { SelectMenu } from './SelectMenu'

const options = [
  { value: 'dev', label: 'Development' },
  { value: 'prod', label: 'Production', disabled: true },
  { value: 'stage', label: 'Staging' },
]

describe('SelectMenu', () => {
  it('shows the selected option and reports a pick', () => {
    const onChange = vi.fn()
    render(
      <SelectMenu label="Environment" options={options} value="dev" onChange={onChange} ui="env" />,
    )
    expect(screen.getByText('Development')).toBeTruthy()
    expect(document.querySelector('[data-ui="env"]')).not.toBeNull()
    fireEvent.mouseDown(screen.getByRole('combobox'))
    const list = within(screen.getByRole('listbox'))
    expect(list.getByRole('option', { name: 'Production' }).getAttribute('aria-disabled')).toBe(
      'true',
    )
    fireEvent.click(list.getByRole('option', { name: 'Staging' }))
    expect(onChange).toHaveBeenCalledWith('stage')
  })

  it('shows the empty text with no options', () => {
    render(
      <SelectMenu
        label="Organisation"
        options={[]}
        value="x"
        onChange={vi.fn()}
        emptyText="None yet"
      />,
    )
    fireEvent.mouseDown(screen.getByRole('combobox'))
    expect(screen.getByText('None yet')).toBeTruthy()
  })
})
