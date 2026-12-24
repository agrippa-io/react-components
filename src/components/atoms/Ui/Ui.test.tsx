import React from 'react'
import { render } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it } from 'vitest'

import { Panel } from './Panel'
import { uiProps } from './uiProps'
import { FieldText } from '../../molecules/Field/FieldText'
import { FieldCreditCardNumber } from '../../molecules/Field/FieldCreditCardNumber'
import { FieldCreditCardExpiration } from '../../molecules/Field/FieldCreditCardExpirationNumber'
import { FieldAutocomplete } from '../../molecules/Field/FieldAutocomplete'

describe('uiProps', () => {
  it('emits data-ui', () => {
    expect(uiProps('save')).toEqual({ 'data-ui': 'save' })
  })
  it('emits data-ui-sensitive only with an id', () => {
    expect(uiProps('cardNumber', { sensitive: true })).toEqual({
      'data-ui': 'cardNumber',
      'data-ui-sensitive': 'true',
    })
    expect(uiProps(undefined, { sensitive: true })).toEqual({})
  })
})

const Form = () => {
  const { control } = useForm({ defaultValues: { a: '', b: '', c: '', d: '' } })
  return (
    <Panel ui="payments.paymentDetails">
      <FieldText name="a" control={control} ui="name" textFieldProps={{}} />
      <FieldCreditCardNumber name="b" control={control} ui="cardNumber" textFieldProps={{}} />
      <FieldCreditCardExpiration name="c" control={control} ui="expiry" sensitive />
      <FieldAutocomplete ui="country" options={[]} />
      <FieldText name="d" control={control} textFieldProps={{}} />
    </Panel>
  )
}

describe('Panel and fields', () => {
  it('marks the panel and every field with its id', () => {
    const { container } = render(<Form />)
    expect(container.querySelector('[data-ui-panel="payments.paymentDetails"]')).not.toBeNull()
    for (const id of ['name', 'cardNumber', 'expiry', 'country']) {
      expect(container.querySelectorAll(`[data-ui-panel] [data-ui="${id}"]`)).toHaveLength(1)
    }
  })
  it('flags sensitive fields; card number is sensitive by default', () => {
    const { container } = render(<Form />)
    const sensitive = (id: string) =>
      container.querySelector(`[data-ui="${id}"]`)?.getAttribute('data-ui-sensitive')
    expect(sensitive('cardNumber')).toBe('true')
    expect(sensitive('expiry')).toBe('true')
    expect(sensitive('name')).toBeNull()
  })
  it('renders no data-ui without ui', () => {
    const { container } = render(<Form />)
    expect(container.querySelectorAll('[data-ui]')).toHaveLength(4)
  })
})
