import React from 'react'
import { List } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { NavLink } from './NavLink'
import { NavSection } from './NavSection'
import { UserMenu } from './UserMenu'

const meta: Meta = { title: 'Molecules/Navigation' }
export default meta

export const Default: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 48, alignItems: 'flex-start' }}>
      <List sx={{ width: 240 }}>
        <NavLink label="Overview" href="#overview" active />
        <NavSection title="Platform" defaultOpen>
          <NavLink label="Services" href="#services" nested />
          <NavLink label="Deploys" href="#deploys" nested />
          <NavLink label="Archived" nested disabled />
        </NavSection>
        <NavSection title="Docs">
          <NavLink label="Guides" href="#guides" nested />
        </NavSection>
      </List>
      <UserMenu
        user={{ displayName: 'Ada Lovelace' }}
        items={[
          { key: 'account', label: 'Account', onSelect: () => undefined },
          { key: 'signout', label: 'Sign out', onSelect: () => undefined, dividerBefore: true },
        ]}
      />
    </div>
  ),
}
