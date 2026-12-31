import { describe, expect, it } from 'vitest'
import { mapGoogleConfigToDataGridRows } from './mapGoogleConfigToDataGridRows'

describe('mapGoogleConfigToDataGridRows', () => {
  it('turns each config entry into a keyed row', () => {
    expect(mapGoogleConfigToDataGridRows({ apiKey: 'k' })).toEqual([
      { id: 'apiKey', key: 'apiKey', value: 'k' },
    ])
  })

  it('returns no rows for an empty config', () => {
    expect(mapGoogleConfigToDataGridRows({} as never)).toEqual([])
  })
})
