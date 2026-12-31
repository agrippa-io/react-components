import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { Money } from './Money'

const meta: Meta<typeof Money> = {
  title: 'Atoms/Money',
  component: Money,
}
export default meta

export const Default: StoryObj<typeof Money> = {
  render: () => <Money cents={123456} currency="USD" locale="en-US" />,
}

export const Placeholder: StoryObj<typeof Money> = {
  render: () => <Money cents={null} currency="USD" />,
}

export const Negative: StoryObj<typeof Money> = {
  render: () => <Money cents={-4250} currency="EUR" locale="de-DE" />,
}
