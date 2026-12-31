import React from 'react'
import { styled } from 'storybook/theming'

const Frame = styled.div(({ theme }) => ({
  padding: 16,
  color: theme.color.defaultText,
  fontSize: theme.typography.size.s2,
}))

/** The Theme panel: an empty frame now; the editors and the controls fill it (steps 1.4 to 1.6). */
export const Panel = () => (
  <Frame data-testid="theme-builder-panel">The theme builder opens here.</Frame>
)
