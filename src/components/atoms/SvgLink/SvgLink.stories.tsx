import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { SvgLink } from './SvgLink'

const meta: Meta<typeof SvgLink> = {
  title: 'Atoms/SvgLink',
  component: SvgLink,
}
export default meta

export const Default: StoryObj<typeof SvgLink> = {
  render: () => (
    <svg width="40" height="40">
      <SvgLink to="/runs/1" label="Open run">
        <circle cx="20" cy="20" r="12" fill="currentColor" />
      </SvgLink>
    </svg>
  ),
}
