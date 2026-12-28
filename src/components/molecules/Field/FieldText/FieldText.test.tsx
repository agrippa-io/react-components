import React from 'react'
import { render } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { FieldText } from './FieldText'

const Harness = ({ sensitive }: { sensitive?: boolean }) => {
  const { control } = useForm({ defaultValues: { name: '' } })
  return (
    <FieldText
      name="name"
      control={control}
      ui="name"
      sensitive={sensitive}
      textFieldProps={{ inputProps: { 'data-x': '1' } }}
    />
  )
}

describe('Components - Molecules - Field - FieldText', () => {
  it('puts data-ui on the input element, not the MUI root', () => {
    const { container } = render(<Harness />)
    const el = container.querySelector('[data-ui="name"]')
    expect(el?.tagName).toEqual('INPUT')
    expect(el?.getAttribute('data-x')).toEqual('1')
    expect(container.querySelectorAll('[data-ui="name"]')).toHaveLength(1)
  })

  it('puts data-ui-sensitive on the same input', () => {
    const { container } = render(<Harness sensitive />)
    expect(
      container.querySelector('input[data-ui="name"][data-ui-sensitive="true"]'),
    ).not.toBeNull()
  })
})
