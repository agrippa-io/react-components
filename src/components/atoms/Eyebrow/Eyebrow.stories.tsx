import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { Eyebrow } from './Eyebrow'

const meta: Meta<typeof Eyebrow> = {
  title: 'Atoms/Eyebrow',
  component: Eyebrow,
}
export default meta

export const Default: StoryObj<typeof Eyebrow> = {
  render: () => <Eyebrow>Epic report · design-system-1</Eyebrow>,
}
