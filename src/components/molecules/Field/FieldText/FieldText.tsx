import React from 'react'

import { TextFieldProps, TextField } from '@mui/material'
import { Controller, ControllerProps } from 'react-hook-form'
import { FieldSuggestion, IUiProps, uiProps } from '../../../atoms/Ui'

export interface IFieldTextProps extends Omit<ControllerProps, 'render'>, IUiProps {
  textFieldProps: TextFieldProps
}

export const FieldText = ({
  name,
  control,
  defaultValue,
  shouldUnregister,
  rules = {},
  ui,
  sensitive,
  textFieldProps = {},
}: IFieldTextProps) => (
  <Controller
    name={name}
    control={control}
    defaultValue={defaultValue}
    shouldUnregister={shouldUnregister}
    rules={rules}
    render={({
      field: { name, value, onBlur, onChange, ref },
      fieldState: { error, invalid /* isTouched, isDirty */ },
    }) => {
      const errorMessage = error?.message
      const helperTextActive = errorMessage || textFieldProps?.helperText

      return (
        <>
          <TextField
            {...textFieldProps}
            {...uiProps(ui, { sensitive })}
            inputProps={textFieldProps?.inputProps}
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            inputRef={ref}
            error={invalid}
            aria-describedby={`${name}-helper-text`}
            helperText={helperTextActive}
          />
          <FieldSuggestion ui={ui} sensitive={sensitive} onChange={(next) => onChange(next)} />
        </>
      )
    }}
  />
)
