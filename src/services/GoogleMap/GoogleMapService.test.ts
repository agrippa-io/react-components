import { beforeEach, describe, expect, it, vi } from 'vitest'

const load = vi.fn()
vi.mock('@googlemaps/js-api-loader', () => ({
  Loader: vi.fn().mockImplementation(function (this: unknown, options: unknown) {
    Object.assign(this as object, { options })
    ;(this as { load: unknown }).load = load
  }),
}))

import { Loader } from '@googlemaps/js-api-loader'
import { GoogleMapService } from './GoogleMapService'
import { GooglePlacesAutocompleteService } from './GooglePlacesAutocompleteService'

beforeEach(() => {
  load.mockReset()
  vi.mocked(Loader).mockClear()
})

describe('GoogleMapService', () => {
  it('loads the client with the default options plus the given ones', async () => {
    const google = { maps: {} }
    load.mockResolvedValue(google)
    const service = new GoogleMapService({ loaderOptions: { apiKey: 'k' } })

    await service.init()

    expect(service.google).toBe(google)
    expect(Loader).toHaveBeenCalledWith({ version: 'weekly', libraries: [], apiKey: 'k' })
  })

  it('logs a failed load and leaves the client unset', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    load.mockRejectedValue(new Error('offline'))
    const service = new GoogleMapService({ loaderOptions: { apiKey: 'k' } })

    await service.init()

    expect(service.google).toBeUndefined()
    expect(error).toHaveBeenCalled()
  })
})

describe('GooglePlacesAutocompleteService', () => {
  it('loads the places library once and answers predictions from the api', async () => {
    const getPlacePredictions = vi.fn().mockResolvedValue({ predictions: [] })
    const AutocompleteService = vi.fn().mockImplementation(function (this: object) {
      Object.assign(this, { getPlacePredictions })
    })
    load.mockResolvedValue({ maps: { places: { AutocompleteService } } })
    const service = new GooglePlacesAutocompleteService({ loaderOptions: { apiKey: 'k' } })

    await service.init()
    await service.init()

    expect(Loader).toHaveBeenCalledTimes(1)
    expect(vi.mocked(Loader).mock.calls[0][0]).toMatchObject({ libraries: ['places'] })
    await expect(service.getPlacePredictions({ input: 'a' })).resolves.toEqual({ predictions: [] })
    expect(getPlacePredictions).toHaveBeenCalledWith({ input: 'a' })
  })

  it('throws when the client did not load', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    load.mockRejectedValue(new Error('offline'))
    const service = new GooglePlacesAutocompleteService({ loaderOptions: { apiKey: 'k' } })

    await expect(service.init()).rejects.toThrow('Failed to load Google Client')
  })

  it('throws predictions before init', async () => {
    const service = new GooglePlacesAutocompleteService({ loaderOptions: { apiKey: 'k' } })

    await expect(service.getPlacePredictions({ input: 'a' })).rejects.toThrow(
      'has not been initialized',
    )
  })
})
