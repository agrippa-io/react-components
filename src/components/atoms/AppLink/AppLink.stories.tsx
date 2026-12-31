import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { AppLink } from './AppLink'

const meta: Meta<typeof AppLink> = {
  title: 'Atoms/AppLink',
  component: AppLink,
}
export default meta

export const Default: StoryObj<typeof AppLink> = {
  render: () => <AppLink to="/runs">Runs</AppLink>,
}
