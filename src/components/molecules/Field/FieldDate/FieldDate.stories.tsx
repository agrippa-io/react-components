import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'
import { FieldValues, useForm } from 'react-hook-form'

import { FieldDate } from './FieldDate'

const meta: Meta<typeof FieldDate> = {
  title: 'Components / molecules / Field / FieldDate',
  component: FieldDate,
}
export default meta

export const Default: StoryObj<typeof FieldDate> = {
  render: () => {
    const { control } = useForm<FieldValues>({ defaultValues: { born: '2000-01-31' } })
    return <FieldDate name="born" control={control} textFieldProps={{ label: 'Date of birth' }} />
  },
}

export const Required: StoryObj<typeof FieldDate> = {
  render: () => {
    const { control } = useForm<FieldValues>({ mode: 'onChange', defaultValues: { due: '' } })
    return (
      <FieldDate
        name="due"
        control={control}
        rules={{ required: 'A date is required' }}
        textFieldProps={{ label: 'Due date', helperText: 'Pick a date' }}
      />
    )
  },
}
