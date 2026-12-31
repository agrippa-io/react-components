import type { Meta, StoryObj } from '@storybook/react-vite'

import { SideNav } from './SideNav'

const sections = [
  { key: 'main', links: [{ key: 'home', label: 'Home', href: '#' }] },
  {
    key: 'admin',
    title: 'Admin',
    defaultOpen: true,
    links: [
      { key: 'users', label: 'Users', href: '#', badge: 3 },
      { key: 'billing', label: 'Billing', href: '#', disabled: true },
    ],
  },
]

const meta: Meta<typeof SideNav> = {
  title: 'Organisms/SideNav',
  component: SideNav,
  args: { sections, activeKey: 'users' },
}
export default meta

type Story = StoryObj<typeof SideNav>

export const Tracker232: Story = { args: { width: 232 } }
export const Portal280: Story = { args: { width: 280 } }
