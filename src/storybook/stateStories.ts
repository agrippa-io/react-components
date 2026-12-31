import type { ComponentProps, JSXElementConstructor } from 'react'
import type { StoryObj } from '@storybook/react-vite'

/**
 * The stories an organism has for its states (design-system-1 D9): Loading, Empty,
 * Error and Denied. Give the props that put the component in each state; a state
 * you leave out gets no story ("a missing state is a missing story").
 *
 *   const states = stateStories<typeof RunList>({ loading: { loading: true }, empty: { runs: [] } })
 *   export const { Loading, Empty } = states
 */
export interface StateProps<P> {
  loading?: Partial<P>
  empty?: Partial<P>
  error?: Partial<P>
  denied?: Partial<P>
}

export interface StateStories<C extends JSXElementConstructor<any>> {
  Loading?: StoryObj<C>
  Empty?: StoryObj<C>
  Error?: StoryObj<C>
  Denied?: StoryObj<C>
}

export function stateStories<C extends JSXElementConstructor<any>>(
  states: StateProps<ComponentProps<C>>,
): StateStories<C> {
  const story = (args?: Partial<ComponentProps<C>>) =>
    args ? ({ args } as StoryObj<C>) : undefined
  const out: StateStories<C> = {}
  const loading = story(states.loading)
  const empty = story(states.empty)
  const error = story(states.error)
  const denied = story(states.denied)
  if (loading) out.Loading = loading
  if (empty) out.Empty = empty
  if (error) out.Error = error
  if (denied) out.Denied = denied
  return out
}
