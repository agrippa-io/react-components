import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { InlineCode } from './InlineCode'

const meta: Meta<typeof InlineCode> = {
  title: 'Atoms/InlineCode',
  component: InlineCode,
}
export default meta

export const Default: StoryObj<typeof InlineCode> = {
  render: () => (
    <span>
      Run <InlineCode>npm test</InlineCode> first
    </span>
  ),
}
