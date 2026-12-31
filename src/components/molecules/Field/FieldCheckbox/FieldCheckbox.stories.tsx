import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'
import { FieldValues, useForm } from 'react-hook-form'

import { FieldCheckbox } from './FieldCheckbox'

const meta: Meta<typeof FieldCheckbox> = {
  title: 'Components / molecules / Field / FieldCheckbox',
  component: FieldCheckbox,
}
export default meta

export const Default: StoryObj<typeof FieldCheckbox> = {
  render: () => {
    const { control } = useForm<FieldValues>({ defaultValues: { accept: false } })
    return <FieldCheckbox name="accept" control={control} label="Accept the terms" />
  },
}

export const Required: StoryObj<typeof FieldCheckbox> = {
  render: () => {
    const { control } = useForm<FieldValues>({
      mode: 'onChange',
      defaultValues: { accept: true },
    })
    return (
      <FieldCheckbox
        name="accept"
        control={control}
        label="Accept the terms (untick to see the error)"
        rules={{ validate: (v: boolean) => v || 'You must accept the terms' }}
      />
    )
  },
}
