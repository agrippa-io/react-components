import { describe, expect, it } from 'vitest'
import { predictionToPlace } from './index'

const order = { USA: ['country', 'region', 'city'] }

describe('predictionToPlace', () => {
  it('maps the description nodes, last first, onto the country key order', () => {
    expect(
      predictionToPlace({ place_id: 'x', description: 'Austin, TX, USA' } as never, order),
    ).toEqual({ place_id: 'x', country: 'USA', region: 'TX', city: 'Austin' })
  })

  it('returns an empty place for an empty description', () => {
    expect(predictionToPlace({ place_id: 'x', description: '' } as never, order)).toEqual({})
  })

  it('throws for a country with no key order', () => {
    expect(() =>
      predictionToPlace({ place_id: 'x', description: 'Paris, France' } as never, order),
    ).toThrow(/Unhandled Country\['France'\]/)
  })
})
