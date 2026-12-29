import React from 'react'
import { render } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { FieldCreditCardExpiration } from './FieldCreditCardExpiration'

const Harness = ({ sensitive }: { sensitive?: boolean }) => {
  const { control } = useForm({ defaultValues: { f: '' } })
  return (
    <FieldCreditCardExpiration
      name="f"
      control={control}
      ui="f"
      sensitive={sensitive}
      textFieldProps={{ inputProps: { 'data-x': '1' } }}
    />
  )
}

describe('Components - Molecules - Field - FieldCreditCardExpiration', () => {
  it('puts data-ui on the input element, not the MUI root', () => {
    const { container } = render(<Harness />)
    const el = container.querySelector('[data-ui="f"]')
    expect(el?.tagName).toEqual('INPUT')
    expect(el?.getAttribute('data-x')).toEqual('1')
    expect(container.querySelectorAll('[data-ui="f"]')).toHaveLength(1)
  })

  it('puts data-ui-sensitive on the same input', () => {
    const { container } = render(<Harness sensitive />)
    expect(container.querySelector('input[data-ui="f"][data-ui-sensitive="true"]')).not.toBeNull()
  })
})
