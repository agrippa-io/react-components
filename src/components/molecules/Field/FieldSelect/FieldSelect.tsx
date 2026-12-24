import React from 'react'

import { MenuItem, TextFieldProps, TextField } from '@mui/material'
import { Controller, ControllerProps } from 'react-hook-form'
import { IUiProps, uiProps } from '../../../atoms/Ui'

export interface IFieldSelectOption {
  value: string | number
  label?: string
}

export interface IFieldSelectProps extends Omit<ControllerProps, 'render'>, IUiProps {
  options: IFieldSelectOption[]
  textFieldProps?: TextFieldProps
}

export const FieldSelect = ({
  name,
  control,
  defaultValue,
  shouldUnregister,
  rules = {},
  ui,
  sensitive,
  options,
  textFieldProps = {},
}: IFieldSelectProps) => (
  <Controller
    name={name}
    control={control}
    defaultValue={defaultValue}
    shouldUnregister={shouldUnregister}
    rules={rules}
    render={({ field: { name, value, onBlur, onChange, ref }, fieldState: { error, invalid } }) => (
      <TextField
        {...textFieldProps}
        {...uiProps(ui, { sensitive })}
        select
        id={name}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        onBlur={onBlur}
        inputRef={ref}
        error={invalid}
        helperText={error?.message || textFieldProps?.helperText}
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label ?? option.value}
          </MenuItem>
        ))}
      </TextField>
    )}
  />
)
