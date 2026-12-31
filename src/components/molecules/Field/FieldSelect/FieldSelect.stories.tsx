import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'
import { FieldValues, useForm } from 'react-hook-form'

import { FieldSelect } from './FieldSelect'

const options = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

const meta: Meta<typeof FieldSelect> = {
  title: 'Components / molecules / Field / FieldSelect',
  component: FieldSelect,
}
export default meta

export const Default: StoryObj<typeof FieldSelect> = {
  render: () => {
    const { control } = useForm<FieldValues>({ defaultValues: { priority: 'medium' } })
    return (
      <FieldSelect
        name="priority"
        control={control}
        options={options}
        textFieldProps={{ label: 'Priority', sx: { minWidth: 200 } }}
      />
    )
  },
}

export const Required: StoryObj<typeof FieldSelect> = {
  render: () => {
    const { control } = useForm<FieldValues>({ mode: 'onChange', defaultValues: { priority: '' } })
    return (
      <FieldSelect
        name="priority"
        control={control}
        options={options}
        rules={{ required: 'Choose a priority' }}
        textFieldProps={{ label: 'Priority', helperText: 'Required', sx: { minWidth: 200 } }}
      />
    )
  },
}
