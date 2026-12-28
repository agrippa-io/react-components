import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FieldAutocomplete } from './FieldAutocomplete'

const options = [
  { id: 1, label: 'Alpha' },
  { id: 2, label: 'Beta' },
]

describe('FieldAutocomplete', () => {
  it('lists the options by label and reports the chosen one', async () => {
    const onChange = vi.fn()
    render(<FieldAutocomplete options={options} onChange={onChange} debounceInterval={0} />)

    await userEvent.click(screen.getByPlaceholderText('Search...'))
    await userEvent.click(await screen.findByText('Beta'))

    expect(onChange).toHaveBeenCalledWith(
      expect.anything(),
      options[1],
      'selectOption',
      expect.anything(),
    )
  })

  it('reports typed input after the debounce', async () => {
    const onInputChange = vi.fn()
    render(
      <FieldAutocomplete options={options} onInputChange={onInputChange} debounceInterval={0} />,
    )

    await userEvent.type(screen.getByPlaceholderText('Search...'), 'Al')

    await waitFor(() =>
      expect(onInputChange).toHaveBeenCalledWith(expect.anything(), 'Al', 'input'),
    )
  })

  it('works without options or an input handler', async () => {
    render(<FieldAutocomplete debounceInterval={0} />)

    await userEvent.type(screen.getByPlaceholderText('Search...'), 'x')

    expect(screen.getByPlaceholderText('Search...')).toHaveValue('x')
  })

  it('uses the given label, option and input renderers', async () => {
    render(
      <FieldAutocomplete
        options={options}
        debounceInterval={0}
        getOptionLabel={(option: { label?: string }) => `#${option.label}`}
        renderOption={(props, option) => (
          <li {...props} key={option.id}>
            custom {option.label}
          </li>
        )}
        renderInput={(params) => (
          <div ref={params.InputProps.ref}>
            <input {...(params.inputProps as object)} placeholder="Pick" />
          </div>
        )}
      />,
    )

    await userEvent.click(screen.getByPlaceholderText('Pick'))

    expect(await screen.findByText('custom Alpha')).toBeInTheDocument()
  })

  it('takes plain strings as options', async () => {
    render(<FieldAutocomplete options={['Gamma', 'Delta']} debounceInterval={0} />)

    await userEvent.click(screen.getByPlaceholderText('Search...'))
    await userEvent.click((await screen.findAllByRole('option'))[0])

    expect(screen.getByPlaceholderText('Search...')).toHaveValue('Gamma')
  })
})
