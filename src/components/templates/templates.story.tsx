import React, { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import Button from '@mui/material/Button'

import { PageHeader } from '../molecules/PageHeader'
import { DataTable } from '../organisms/DataTable'
import { SideNav } from '../organisms/SideNav'
import { TopBar } from '../organisms/TopBar'
import { AppShellTemplate } from './AppShellTemplate'
import { AuthTemplate } from './AuthTemplate'
import { DashboardTemplate } from './DashboardTemplate'
import { DetailPageTemplate } from './DetailPageTemplate'
import { ListPageTemplate } from './ListPageTemplate'
import { TabbedPageTemplate } from './TabbedPageTemplate'

// Every template filled with fixture organisms. Pick the theme and mode in the toolbar
// (or "all" for the grid); each story has a desktop and a narrow (below md) variant,
// which the visual test captures at 1280 and 390 px wide through the viewport tags.
const meta: Meta = {
  title: 'Templates/Generic/Filled',
  parameters: { layout: 'fullscreen' },
}
export default meta

type Story = StoryObj

const desktop = ['viewport-desktop']
const narrow = ['viewport-narrow']

interface Org {
  id: string
  name: string
  plan: string
}
const rows: Org[] = [
  { id: 'o1', name: 'Acme', plan: 'Pro' },
  { id: 'o2', name: 'Globex', plan: 'Free' },
  { id: 'o3', name: 'Initech', plan: 'Team' },
]

const table = (
  <DataTable<Org>
    columns={[
      { key: 'name', header: 'Name', sortable: true },
      { key: 'plan', header: 'Plan' },
    ]}
    rows={rows}
    getRowId={(r) => r.id}
    total={3}
    page={1}
    pageSize={10}
    onPageChange={() => {}}
    onPageSizeChange={() => {}}
    onSearchChange={() => {}}
    sort="name"
    order="asc"
    onSortChange={() => {}}
    rowActions={() => <Button size="small">Edit</Button>}
  />
)

const header = (
  <PageHeader
    title="Organisations"
    description="Everyone with an account"
    actions={<Button variant="contained">New</Button>}
  />
)

const panel = (text: string) => (
  <div style={{ border: '1px dashed currentColor', padding: 16, borderRadius: 4 }}>{text}</div>
)

const sections = [
  {
    key: 'main',
    links: [
      { key: 'home', label: 'Home', href: '#' },
      { key: 'orgs', label: 'Organisations', href: '#', badge: 3 },
      { key: 'settings', label: 'Settings', href: '#' },
    ],
  },
]

const Shell = () => (
  <AppShellTemplate
    renderTopBar={(menu) => <TopBar title="Console" leading={menu} />}
    sideNav={<SideNav sections={sections} activeKey="orgs" />}
  >
    <ListPageTemplate header={header} filters={panel('Filters')}>
      {table}
    </ListPageTemplate>
  </AppShellTemplate>
)

const Auth = () => (
  <AuthTemplate title="Sign in" subtitle="Use your work email" logo={<strong>Agrippa</strong>}>
    <Button variant="contained" fullWidth>
      Continue
    </Button>
  </AuthTemplate>
)

const List = () => (
  <ListPageTemplate header={header} filters={panel('Filters')}>
    {table}
  </ListPageTemplate>
)

const Detail = () => (
  <DetailPageTemplate
    header={
      <PageHeader
        title="Acme"
        breadcrumbs={[{ label: 'Organisations', href: '#' }, { label: 'Acme' }]}
      />
    }
    top={panel('Summary')}
    main={table}
    aside={panel('Aside')}
    bottom={panel('History')}
  />
)

const Dashboard = () => (
  <DashboardTemplate header={<PageHeader title="Overview" />}>
    {[1, 2, 3, 4, 5].map((i) => (
      <React.Fragment key={i}>{panel(`Panel ${i}`)}</React.Fragment>
    ))}
  </DashboardTemplate>
)

const Tabbed = () => {
  const [value, setValue] = useState('orgs')
  return (
    <TabbedPageTemplate
      header={<PageHeader title="Account" />}
      tabs={[
        { value: 'orgs', label: 'Organisations' },
        { value: 'members', label: 'Members' },
      ]}
      value={value}
      onChange={setValue}
    >
      {table}
    </TabbedPageTemplate>
  )
}

export const AppShellDesktop: Story = { render: Shell, tags: desktop }
export const AppShellNarrow: Story = { render: Shell, tags: narrow }
export const AuthDesktop: Story = { render: Auth, tags: desktop }
export const AuthNarrow: Story = { render: Auth, tags: narrow }
export const ListDesktop: Story = { render: List, tags: desktop }
export const ListNarrow: Story = { render: List, tags: narrow }
export const DetailDesktop: Story = { render: Detail, tags: desktop }
export const DetailNarrow: Story = { render: Detail, tags: narrow }
export const DashboardDesktop: Story = { render: Dashboard, tags: desktop }
export const DashboardNarrow: Story = { render: Dashboard, tags: narrow }
export const TabbedDesktop: Story = { render: Tabbed, tags: desktop }
export const TabbedNarrow: Story = { render: Tabbed, tags: narrow }
