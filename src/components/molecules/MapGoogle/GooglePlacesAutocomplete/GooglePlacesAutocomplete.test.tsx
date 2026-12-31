import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const init = vi.fn()
const getPlacePredictions = vi.fn()
vi.mock('../../../../services/GoogleMap', () => ({
  GooglePlacesAutocompleteService: class {
    init = init
    getPlacePredictions = getPlacePredictions
  },
}))

import { GooglePlacesAutocomplete } from './GooglePlacesAutocomplete'

const predictions = [
  { id: 'a', place_id: 'pa', description: 'Austin, TX, USA' },
  { id: 'b', place_id: 'pb', description: 'Boston, MA, USA' },
]

beforeEach(() => {
  vi.restoreAllMocks()
  init.mockReset().mockResolvedValue(undefined)
  getPlacePredictions.mockReset().mockResolvedValue({ predictions })
})

const type = async (value: string) =>
  userEvent.type(screen.getByPlaceholderText('Search...'), value)

describe('GooglePlacesAutocomplete', () => {
  it('fetches predictions for what is typed and lists them', async () => {
    const onInputChange = vi.fn()
    render(
      <GooglePlacesAutocomplete
        config={{ apiKey: 'k' }}
        request={{ componentRestrictions: { country: 'us' } }}
        onInputChange={onInputChange}
      />,
    )
    await waitFor(() => expect(init).toHaveBeenCalled())
    await new Promise((r) => setTimeout(r, 0))

    await type('Au')

    expect(await screen.findByText('Austin, TX, USA', {}, { timeout: 3000 })).toBeInTheDocument()
    expect(getPlacePredictions).toHaveBeenCalledWith(
      expect.objectContaining({ input: 'Au', componentRestrictions: { country: 'us' } }),
    )
    expect(onInputChange).toHaveBeenCalled()
  })

  it('selects an option, comparing by place id', async () => {
    const onChange = vi.fn()
    render(<GooglePlacesAutocomplete config={{ apiKey: 'k' }} onChange={onChange} />)
    await waitFor(() => expect(init).toHaveBeenCalled())
    await new Promise((r) => setTimeout(r, 0))

    await type('B')
    await userEvent.click(await screen.findByText('Boston, MA, USA', {}, { timeout: 3000 }))

    expect(onChange).toHaveBeenCalledWith(
      expect.anything(),
      predictions[1],
      'selectOption',
      expect.anything(),
    )
  })

  it('passes input through before the service is ready', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    init.mockReturnValue(new Promise(() => {}))
    const onInputChange = vi.fn()
    render(<GooglePlacesAutocomplete config={{ apiKey: 'k' }} onInputChange={onInputChange} />)

    await type('Q')

    await waitFor(() => expect(warn).toHaveBeenCalledWith('GooglePlacesService - Not Initialized'))
    expect(onInputChange).toHaveBeenCalled()
    expect(getPlacePredictions).not.toHaveBeenCalledWith(expect.objectContaining({ input: 'Q' }))
  })

  it('logs when the service fails to start', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    init.mockRejectedValue(new Error('boom'))
    render(<GooglePlacesAutocomplete config={{ apiKey: 'k' }} />)

    await waitFor(() =>
      expect(error).toHaveBeenCalledWith(
        'Failed to initialize GooglePlacesService',
        expect.any(Error),
      ),
    )
  })

  it('logs when predictions fail, and tolerates an empty answer', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<GooglePlacesAutocomplete config={{ apiKey: 'k' }} />)
    await waitFor(() => expect(init).toHaveBeenCalled())
    await new Promise((r) => setTimeout(r, 0))

    getPlacePredictions.mockRejectedValueOnce(new Error('quota'))
    await type('A')
    await waitFor(() =>
      expect(error).toHaveBeenCalledWith(
        'Failed to fetch Google Places Autocomplete results',
        expect.any(Error),
      ),
    )

    getPlacePredictions.mockResolvedValueOnce({})
    await type('b')
    await waitFor(() => expect(getPlacePredictions).toHaveBeenCalledTimes(2))
  })

  it('reports clearing the input without a lookup, and honours custom renderers', async () => {
    const onInputChange = vi.fn()
    render(
      <GooglePlacesAutocomplete
        config={{ apiKey: 'k' }}
        onInputChange={onInputChange}
        renderInput={(params) => (
          <div ref={params.InputProps.ref}>
            <input {...(params.inputProps as object)} placeholder="Search..." />
          </div>
        )}
        renderOption={(props, option) => (
          <li {...props} key={option.id}>
            hit {option.description}
          </li>
        )}
        filterOptions={(o) => o}
        getOptionLabel={(o) => (o as { description: string }).description}
        isOptionEqualToValue={() => false}
      />,
    )
    await waitFor(() => expect(init).toHaveBeenCalled())
    await new Promise((r) => setTimeout(r, 0))

    await type('A')
    expect(
      await screen.findByText('hit Austin, TX, USA', {}, { timeout: 3000 }),
    ).toBeInTheDocument()
    await userEvent.clear(screen.getByPlaceholderText('Search...'))

    await waitFor(() =>
      expect(onInputChange).toHaveBeenLastCalledWith(expect.anything(), '', 'input'),
    )
    expect(getPlacePredictions).toHaveBeenCalledTimes(1)
  })

  it('labels a free-typed string by itself', async () => {
    const onChange = vi.fn()
    render(<GooglePlacesAutocomplete config={{ apiKey: 'k' }} freeSolo onChange={onChange} />)
    await waitFor(() => expect(init).toHaveBeenCalled())

    await userEvent.type(screen.getByPlaceholderText('Search...'), 'Nowhere{Enter}')

    expect(onChange).toHaveBeenCalledWith(
      expect.anything(),
      'Nowhere',
      'createOption',
      expect.anything(),
    )
    expect(screen.getByPlaceholderText('Search...')).toHaveValue('Nowhere')
  })
})
