import React from 'react'
import { fireEvent, render } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it } from 'vitest'

import { Panel } from './Panel'
import { SuggestionBoxProvider } from './Suggestion'
import { uiProps } from './uiProps'
import { FieldText } from '../../molecules/Field/FieldText'
import { FieldCreditCardNumber } from '../../molecules/Field/FieldCreditCardNumber'
import { FieldCreditCardExpiration } from '../../molecules/Field/FieldCreditCardExpirationNumber'
import { FieldAutocomplete } from '../../molecules/Field/FieldAutocomplete'
import { FieldSelect } from '../../molecules/Field/FieldSelect'
import { FieldCheckbox } from '../../molecules/Field/FieldCheckbox'
import { FieldDate } from '../../molecules/Field/FieldDate'

describe('uiProps', () => {
  it('emits data-ui', () => {
    expect(uiProps('save')).toEqual({ 'data-ui': 'save' })
  })
  it('emits data-ui-custom for a custom component, only with an id', () => {
    expect(uiProps('seatPicker', { custom: true })).toEqual({
      'data-ui': 'seatPicker',
      'data-ui-custom': 'true',
    })
    expect(uiProps('seatPicker', { custom: true, sensitive: true })).toEqual({
      'data-ui': 'seatPicker',
      'data-ui-sensitive': 'true',
      'data-ui-custom': 'true',
    })
    expect(uiProps(undefined, { custom: true })).toEqual({})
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

describe('FieldSelect, FieldCheckbox, FieldDate', () => {
  const Extra = () => {
    const { control, watch } = useForm({ defaultValues: { s: 'a', c: false, d: '2026-01-02' } })
    return (
      <Panel ui="extra">
        <FieldSelect
          name="s"
          control={control}
          ui="kind"
          options={[{ value: 'a', label: 'A' }, { value: 'b' }]}
        />
        <FieldCheckbox name="c" control={control} ui="agree" label="Agree" />
        <FieldDate name="d" control={control} ui="when" sensitive />
        <output data-testid="v">{JSON.stringify(watch())}</output>
      </Panel>
    )
  }
  it('emits ids, sensitive and keeps form values', () => {
    const { container, getByTestId } = render(<Extra />)
    for (const id of ['kind', 'agree', 'when']) {
      expect(container.querySelectorAll(`[data-ui-panel] [data-ui="${id}"]`)).toHaveLength(1)
    }
    expect(container.querySelector('[data-ui="when"]')?.getAttribute('data-ui-sensitive')).toBe(
      'true',
    )
    expect(
      container.querySelector('[data-ui="kind"]')?.getAttribute('data-ui-sensitive'),
    ).toBeNull()
    fireEvent.click(container.querySelector('[data-ui="agree"] input') as Element)
    expect(JSON.parse(getByTestId('v').textContent as string).c).toBe(true)
    const date = container.querySelector('[data-ui="when"] input') as HTMLInputElement
    expect(date.type).toBe('date')
    fireEvent.change(date, { target: { value: '2026-03-04' } })
    expect(JSON.parse(getByTestId('v').textContent as string).d).toBe('2026-03-04')
  })
})

describe('Field suggestions', () => {
  const Box = ({
    panel,
    target,
    onChange,
  }: {
    panel: string
    target: string
    onChange: (v: string) => void
  }) => (
    <button type="button" data-testid={`box-${panel}-${target}`} onClick={() => onChange('Ada')}>
      accept
    </button>
  )
  const Suggest = ({ sensitive = false, provider = true }) => {
    const { control, watch } = useForm({ defaultValues: { n: '' } })
    const body = (
      <Panel ui="settings.profile">
        <FieldText
          name="n"
          control={control}
          ui="name"
          sensitive={sensitive}
          rules={{ validate: (v) => v !== 'bad' || 'no' }}
          textFieldProps={{}}
        />
        <output data-testid="v">{watch('n')}</output>
      </Panel>
    )
    return provider ? <SuggestionBoxProvider box={Box}>{body}</SuggestionBoxProvider> : body
  }
  it('shows the box for a field in a panel and accepting goes through the field onChange', () => {
    const { getByTestId } = render(<Suggest />)
    fireEvent.click(getByTestId('box-settings.profile-name'))
    expect(getByTestId('v').textContent).toBe('Ada')
  })
  it('shows nothing for a sensitive field or without a provider', () => {
    expect(render(<Suggest sensitive />).queryByTestId('box-settings.profile-name')).toBeNull()
    expect(
      render(<Suggest provider={false} />).queryByTestId('box-settings.profile-name'),
    ).toBeNull()
  })
})
