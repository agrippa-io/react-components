import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'
import { FieldValues, useForm } from 'react-hook-form'

import { FieldText } from '../../molecules/Field/FieldText'
import { ReactHookFormStatePane } from './ReactHookFormStatePane'

const meta: Meta<typeof ReactHookFormStatePane> = {
  title: 'Components / organisms / ReactHookFormStatePane',
  component: ReactHookFormStatePane,
}
export default meta

export const Default: StoryObj<typeof ReactHookFormStatePane> = {
  render: () => {
    const { control } = useForm<FieldValues>({ mode: 'onChange', defaultValues: { name: '' } })
    return (
      <div style={{ display: 'flex', gap: 16 }}>
        <FieldText
          name="name"
          control={control}
          rules={{ required: 'Name is required' }}
          textFieldProps={{ label: 'Name (type to change the state)' }}
        />
        <ReactHookFormStatePane control={control} />
      </div>
    )
  },
}
