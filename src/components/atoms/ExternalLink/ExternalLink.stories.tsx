import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { ExternalLink } from './ExternalLink'

const meta: Meta<typeof ExternalLink> = {
  title: 'Atoms/ExternalLink',
  component: ExternalLink,
}
export default meta

export const Default: StoryObj<typeof ExternalLink> = {
  render: () => <ExternalLink href="https://example.com">Pull request #1</ExternalLink>,
}

export const UnsafeUrl: StoryObj<typeof ExternalLink> = {
  render: () => <ExternalLink href="javascript:alert(1)">Shown as text</ExternalLink>,
}
