import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { MainContentProgressBar } from './MainContentProgressBar'

const meta: Meta<typeof MainContentProgressBar> = {
  title: 'Atoms/MainContentProgressBar',
  component: MainContentProgressBar,
  args: { value: 60 },
}
meta.decorators = [
  (Story) => (
    <div style={{ position: 'relative', height: 40 }}>
      <Story />
    </div>
  ),
]
export default meta

type Story = StoryObj<typeof MainContentProgressBar>

export const Default: Story = {}
export const Indeterminate: Story = { args: { value: undefined } }
