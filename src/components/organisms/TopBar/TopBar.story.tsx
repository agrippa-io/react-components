import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { TopBar } from './TopBar'

const meta: Meta<typeof TopBar> = {
  title: 'Organisms/Generic/TopBar',
  component: TopBar,
  args: {
    title: 'Dev portal',
    mode: 'light',
    onModeChange: () => {},
    user: { displayName: 'Ada Lovelace' },
    userMenuItems: [
      { key: 'profile', label: 'Profile', onSelect: () => {} },
      { key: 'out', label: 'Sign out', onSelect: () => {}, dividerBefore: true },
    ],
  },
}
export default meta

export const Default: StoryObj<typeof TopBar> = {}

export const WithLogoAndActions: StoryObj<typeof TopBar> = {
  args: { logo: <strong>Agrippa</strong>, actions: <button>Docs</button> },
}

export const Minimal: StoryObj<typeof TopBar> = {
  args: { onModeChange: undefined, userMenuItems: undefined },
}
