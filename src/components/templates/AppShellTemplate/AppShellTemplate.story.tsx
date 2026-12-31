import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { SideNav } from '../../organisms/SideNav'
import { TopBar } from '../../organisms/TopBar'
import { AppShellTemplate } from './AppShellTemplate'

const sections = [
  {
    key: 'main',
    links: [
      { key: 'home', label: 'Home', href: '#' },
      { key: 'epics', label: 'Epics', href: '#', badge: 3 },
    ],
  },
]

const meta: Meta<typeof AppShellTemplate> = {
  title: 'Templates/Generic/AppShellTemplate',
  component: AppShellTemplate,
  parameters: { layout: 'fullscreen' },
  args: {
    renderTopBar: (menu) => <TopBar title="App" leading={menu} />,
    sideNav: <SideNav sections={sections} activeKey="home" />,
    children: <p>Page content</p>,
  },
}
export default meta

export const Default: StoryObj<typeof AppShellTemplate> = {}
export const Wide: StoryObj<typeof AppShellTemplate> = {
  args: { sideNavWidth: 280, topBarHeight: 65 },
}
