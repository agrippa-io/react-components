import React from 'react'
import { render, screen, within } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it } from 'vitest'
import { ReactHookFormStatePane } from './ReactHookFormStatePane'
import { FormStateTable } from './components/FormStateTable'
import { TableFieldRow, TableFields } from './components/TableFields'

const rowValue = (name: string) =>
  within(screen.getByText(name).closest('tr') as HTMLElement).getAllByRole('cell')[1].textContent

describe('FormStateTable', () => {
  it('shows each flag as true or false and the submit count', () => {
    render(
      <FormStateTable
        isDirty
        isSubmitted={false}
        isSubmitSuccessful
        isSubmitting={false}
        isLoading={false}
        submitCount={3}
        isValid
        isValidating={false}
      />,
    )

    expect(rowValue('isDirty')).toBe('true')
    expect(rowValue('isSubmitted')).toBe('false')
    expect(rowValue('isSubmitSuccessful')).toBe('true')
    expect(rowValue('isValid')).toBe('true')
    expect(rowValue('isLoading')).toBe('false')
    expect(rowValue('submitCount')).toBe('3')
  })
})

describe('ReactHookFormStatePane', () => {
  it('shows the state of the form it is given', () => {
    const Host = () => {
      const { control } = useForm()
      return <ReactHookFormStatePane control={control as never} sx={{ p: 1 }} />
    }
    render(<Host />)

    expect(screen.getByText('Form State')).toBeInTheDocument()
    expect(rowValue('isDirty')).toBe('false')
    expect(rowValue('submitCount')).toBe('0')
  })
})

describe('TableFields', () => {
  it('shows the empty message when there is no state', () => {
    render(<TableFields name="Errors" state={{}} emptyMessage="Nothing here" />)

    expect(screen.getByText('Errors')).toBeInTheDocument()
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
  })

  it('defaults the empty message', () => {
    render(<TableFields name="Errors" state={{}} />)

    expect(screen.getByText('No Data')).toBeInTheDocument()
  })

  it('lists each field with its state, leaving out the ref', () => {
    render(
      <table>
        <tbody>
          <TableFieldRow
            emptyMessage="none"
            state={{ email: { type: 'required', message: 'Required', ref: 'skip' } }}
          />
        </tbody>
      </table>,
    )

    expect(screen.getByText('email')).toBeInTheDocument()
    expect(screen.getByText('required')).toBeInTheDocument()
    expect(screen.getByText('Required')).toBeInTheDocument()
    expect(screen.queryByText('skip')).toBeNull()
  })
})
