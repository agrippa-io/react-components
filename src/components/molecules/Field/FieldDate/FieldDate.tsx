import React from 'react'

import { TextFieldProps, TextField } from '@mui/material'
import { Controller, ControllerProps } from 'react-hook-form'
import { IUiProps, uiProps } from '../../../atoms/Ui'

export interface IFieldDateProps extends Omit<ControllerProps, 'render'>, IUiProps {
  textFieldProps?: TextFieldProps
}

/** A native date input (value `YYYY-MM-DD`), no date-picker dependency. */
export const FieldDate = ({
  name,
  control,
  defaultValue,
  shouldUnregister,
  rules = {},
  ui,
  sensitive,
  textFieldProps = {},
}: IFieldDateProps) => (
  <Controller
    name={name}
    control={control}
    defaultValue={defaultValue}
    shouldUnregister={shouldUnregister}
    rules={rules}
    render={({ field: { name, value, onBlur, onChange, ref }, fieldState: { error, invalid } }) => (
      <TextField
        {...textFieldProps}
        inputProps={{ ...textFieldProps?.inputProps, ...uiProps(ui, { sensitive }) }}
        type="date"
        InputLabelProps={{ shrink: true, ...textFieldProps.InputLabelProps }}
        id={name}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        onBlur={onBlur}
        inputRef={ref}
        error={invalid}
        helperText={error?.message || textFieldProps?.helperText}
      />
    )}
  />
)
