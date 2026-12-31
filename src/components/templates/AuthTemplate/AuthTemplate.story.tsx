import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { AuthTemplate } from './AuthTemplate'

const meta: Meta<typeof AuthTemplate> = {
  title: 'Templates/Generic/AuthTemplate',
  component: AuthTemplate,
  parameters: { layout: 'fullscreen' },
  args: {
    title: 'Sign in',
    subtitle: 'Use your work email',
    logo: <strong>Agrippa</strong>,
    children: <p>Form goes here</p>,
  },
}
export default meta

export const Default: StoryObj<typeof AuthTemplate> = {}
