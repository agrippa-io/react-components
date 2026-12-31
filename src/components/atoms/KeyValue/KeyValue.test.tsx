import React from 'react'
import { render, screen } from '@testing-library/react'
import { Table, TableBody } from '@mui/material'

import { KeyValue } from './KeyValue'

const wrap = (ui: React.ReactElement) =>
  render(
    <Table>
      <TableBody>{ui}</TableBody>
    </Table>,
  )

describe('KeyValue', () => {
  it('renders the label as a row header and the value', () => {
    wrap(
      <KeyValue label="Branch" className="x">
        main
      </KeyValue>,
    )
    expect(screen.getByRole('rowheader', { name: 'Branch' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'main' })).toBeInTheDocument()
    expect(screen.getByRole('row')).toHaveClass('x')
  })

  it('sets the label width', () => {
    wrap(
      <KeyValue label="A" labelWidth={120}>
        b
      </KeyValue>,
    )
    expect(screen.getByRole('rowheader')).toHaveStyle({ width: '120px' })
  })
})
