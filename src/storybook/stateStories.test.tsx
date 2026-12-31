import React from 'react'
import { stateStories } from './stateStories'

const Thing = (props: {
  loading?: boolean
  items?: string[]
  error?: string
  deniedReason?: string
}) => <div>{props.error}</div>

describe('stateStories', () => {
  it('makes a story with the given args for each state given', () => {
    const states = stateStories<typeof Thing>({
      loading: { loading: true },
      empty: { items: [] },
      error: { error: 'boom' },
      denied: { deniedReason: 'no' },
    })
    expect(states.Loading?.args).toEqual({ loading: true })
    expect(states.Empty?.args).toEqual({ items: [] })
    expect(states.Error?.args).toEqual({ error: 'boom' })
    expect(states.Denied?.args).toEqual({ deniedReason: 'no' })
  })

  it('makes no story for a state left out', () => {
    expect(Object.keys(stateStories<typeof Thing>({ empty: { items: [] } }))).toEqual(['Empty'])
  })
})
