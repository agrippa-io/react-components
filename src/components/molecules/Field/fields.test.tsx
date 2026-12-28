import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FieldValues, useForm } from 'react-hook-form'
import { describe, expect, it } from 'vitest'
import { FieldCheckbox } from './FieldCheckbox/FieldCheckbox'
import { FieldCreditCardExpiration } from './FieldCreditCardExpirationNumber/FieldCreditCardExpiration'
import { FieldCreditCardNumber } from './FieldCreditCardNumber/FieldCreditCardNumber'
import { FieldDate } from './FieldDate/FieldDate'
import { FieldSelect } from './FieldSelect/FieldSelect'
import { FieldText } from './FieldText/FieldText'

type Control = ReturnType<typeof useForm<FieldValues>>['control']

// A form around one field, with a button that validates it.
function Form({ children }: { children: (control: Control) => React.ReactNode }) {
  const { control, handleSubmit } = useForm<FieldValues>({ mode: 'onSubmit' })
  return (
    <form onSubmit={handleSubmit(() => {})}>
      {children(control)}
      <button type="submit">Save</button>
    </form>
  )
}

const submit = () => userEvent.click(screen.getByRole('button', { name: 'Save' }))

describe('FieldText', () => {
  it('shows the hint, then the validation message over it', async () => {
    render(
      <Form>
        {(control) => (
          <FieldText
            name="n"
            control={control}
            rules={{ required: 'Name is required' }}
            textFieldProps={{ helperText: 'Your name' }}
          />
        )}
      </Form>,
    )
    expect(screen.getByText('Your name')).toBeInTheDocument()

    await submit()

    expect(await screen.findByText('Name is required')).toBeInTheDocument()
  })

  it('works with only a name and a control', () => {
    render(
      <Form>
        {(control) => <FieldText name="n" control={control} textFieldProps={undefined as never} />}
      </Form>,
    )

    expect(document.getElementById('n')).not.toBeNull()
  })
})

describe('FieldCheckbox', () => {
  it('toggles, and shows the validation message', async () => {
    render(
      <Form>
        {(control) => (
          <FieldCheckbox
            name="c"
            control={control}
            label="Agree"
            rules={{ validate: (v) => v || 'Must agree' }}
          />
        )}
      </Form>,
    )

    await submit()
    expect(await screen.findByText('Must agree')).toBeInTheDocument()

    await userEvent.click(screen.getByLabelText('Agree'))
    expect(screen.getByLabelText('Agree')).toBeChecked()
  })

  it('works with no label and no rules', () => {
    render(<Form>{(control) => <FieldCheckbox name="c" control={control} />}</Form>)

    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })
})

describe('FieldDate', () => {
  it('takes a date, and shows the hint or the validation message', async () => {
    render(
      <Form>
        {(control) => (
          <FieldDate
            name="d"
            control={control}
            rules={{ required: 'Pick a date' }}
            textFieldProps={{ helperText: 'When' }}
          />
        )}
      </Form>,
    )
    expect(screen.getByText('When')).toBeInTheDocument()

    await submit()
    expect(await screen.findByText('Pick a date')).toBeInTheDocument()
  })

  it('works with no extra props', () => {
    render(<Form>{(control) => <FieldDate name="d" control={control} />}</Form>)

    expect(document.getElementById('d')).toHaveAttribute('type', 'date')
  })
})

describe('FieldSelect', () => {
  const options = [{ value: 'a', label: 'Option A' }, { value: 'b' }]

  it('lists options by label or value and shows the validation message', async () => {
    render(
      <Form>
        {(control) => (
          <FieldSelect
            name="s"
            control={control}
            options={options}
            rules={{ required: 'Choose one' }}
            textFieldProps={{ helperText: 'Pick' }}
          />
        )}
      </Form>,
    )
    expect(screen.getByText('Pick')).toBeInTheDocument()

    await submit()
    expect(await screen.findByText('Choose one')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('combobox'))
    expect(await screen.findByRole('option', { name: 'Option A' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'b' })).toBeInTheDocument()
  })

  it('works with no extra props', () => {
    render(<Form>{(control) => <FieldSelect name="s" control={control} options={options} />}</Form>)

    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })
})

describe('FieldCreditCardNumber', () => {
  it('shows the card logo once the number says one brand, and the validation message', async () => {
    render(
      <Form>
        {(control) => (
          <FieldCreditCardNumber
            name="cc"
            control={control}
            defaultValue=""
            rules={{ required: 'Card is required' }}
            textFieldProps={{ helperText: 'Number' }}
          />
        )}
      </Form>,
    )
    const input = document.getElementById('cc') as HTMLInputElement
    expect(document.querySelector('svg')).toBeNull()
    expect(screen.getByText('Number')).toBeInTheDocument()

    await submit()
    expect(await screen.findByText('Card is required')).toBeInTheDocument()

    await userEvent.type(input, '4111111111111111')
    await waitFor(() => expect(document.querySelector('svg')).not.toBeNull())
  })

  it('shows no logo while the brand is ambiguous, and works with no extra props', async () => {
    render(
      <Form>
        {(control) => (
          <FieldCreditCardNumber
            name="cc"
            control={control}
            defaultValue=""
            textFieldProps={undefined as never}
          />
        )}
      </Form>,
    )

    await userEvent.type(document.getElementById('cc') as HTMLInputElement, '6')

    expect(document.querySelector('svg')).toBeNull()
  })
})

describe('FieldCreditCardExpiration', () => {
  it('takes a masked date and shows the validation message', async () => {
    render(
      <Form>
        {(control) => (
          <FieldCreditCardExpiration
            name="exp"
            control={control}
            defaultValue=""
            textFieldProps={{ helperText: 'MM/YY' }}
          />
        )}
      </Form>,
    )
    expect(screen.getByText('MM/YY', { selector: 'p' })).toBeInTheDocument()

    await submit()
    expect(await screen.findByText('Expiration is required')).toBeInTheDocument()

    await userEvent.type(screen.getByPlaceholderText('MM/YY'), '0120')
    await submit()
    expect(await screen.findByText('Expired')).toBeInTheDocument()
  })

  it('works with no extra props', () => {
    render(
      <Form>
        {(control) => <FieldCreditCardExpiration name="exp" control={control} defaultValue="" />}
      </Form>,
    )

    expect(screen.getByPlaceholderText('MM/YY')).toBeInTheDocument()
  })
})
