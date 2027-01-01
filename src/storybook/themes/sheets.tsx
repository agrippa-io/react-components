import React, { useState } from 'react'

import { AtomsSheet } from '../../components/atoms/AtomsSheet'
import { Eyebrow } from '../../components/atoms/Eyebrow'
import { StatusPill } from '../../components/atoms/StatusPill'
import { Card } from '../../components/molecules/Card'
import { EmptyState } from '../../components/molecules/EmptyState'
import { ErrorState } from '../../components/molecules/ErrorState'
import { PageHeader } from '../../components/molecules/PageHeader'
import { SectionPanel } from '../../components/molecules/SectionPanel'
import { StatTile } from '../../components/molecules/StatTile'
import { TabBar } from '../../components/molecules/TabBar'
import { SimpleTable } from '../../components/organisms/SimpleTable'
import { DashboardTemplate } from '../../components/templates/DashboardTemplate'

export { SHEETS } from '../../../addons/theme-builder/src/constants'

export const sheetTitle = (name: string) => `Themes/Sheet/${name}`

export const AtomsSheetCanvas = AtomsSheet

export const MoleculesSheet = () => {
  const [tab, setTab] = useState('a')
  return (
    <div style={{ display: 'grid', gap: 16 }} data-testid="molecules-sheet">
      <Eyebrow>Molecules · a set</Eyebrow>
      <PageHeader title="Page header" eyebrow="Eyebrow" description="A line under the title." />
      <TabBar
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
        ]}
      />
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <StatTile label="Open connections" value="1,204" detail="on 3 instances" />
        <Card title="Card" description="Dashboards">
          Body text
        </Card>
      </div>
      <SectionPanel title="Section panel" aside="aside">
        Panel content
      </SectionPanel>
      <EmptyState title="Nothing here yet" description="Add the first one." />
      <ErrorState title="Something failed" message="Try again." onRetry={() => {}} />
    </div>
  )
}

interface Run {
  id: string
  name: string
  status: string
}

const rows: Run[] = [
  { id: 'r1', name: 'Build', status: 'passed' },
  { id: 'r2', name: 'Deploy', status: 'failed' },
  { id: 'r3', name: 'Test', status: 'running' },
]

const RunTable = () => (
  <SimpleTable<Run>
    columns={[
      { key: 'name', header: 'Name' },
      {
        key: 'status',
        header: 'Status',
        align: 'right',
        render: (r: Run) => <StatusPill status={r.status} />,
      },
    ]}
    rows={rows}
    getRowId={(r: Run) => r.id}
  />
)

export const OrganismsSheet = () => (
  <div style={{ display: 'grid', gap: 16 }} data-testid="organisms-sheet">
    <Eyebrow>Organisms · a set</Eyebrow>
    <RunTable />
  </div>
)

export const PageSheet = () => (
  <div data-testid="page-sheet">
    <DashboardTemplate header={<PageHeader title="Dashboard" eyebrow="Overview" />}>
      <StatTile label="Runs today" value="42" />
      <StatTile label="Failures" value="3" />
      <SectionPanel title="Recent runs">
        <RunTable />
      </SectionPanel>
    </DashboardTemplate>
  </div>
)
