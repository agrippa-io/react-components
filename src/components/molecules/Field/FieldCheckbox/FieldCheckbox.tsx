import React from 'react'

import { Checkbox, CheckboxProps, FormControlLabel, FormHelperText } from '@mui/material'
import { Controller, ControllerProps } from 'react-hook-form'
import { IUiProps, uiProps } from '../../../atoms/Ui'

export interface IFieldCheckboxProps extends Omit<ControllerProps, 'render'>, IUiProps {
  label?: React.ReactNode
  checkboxProps?: CheckboxProps
}

/** `ui` lands on the checkbox root (the span around the input), which holds `.Mui-checked`. */
export const FieldCheckbox = ({
  name,
  control,
  defaultValue = false,
  shouldUnregister,
  rules = {},
  ui,
  sensitive,
  label,
  checkboxProps = {},
}: IFieldCheckboxProps) => (
  <Controller
    name={name}
    control={control}
    defaultValue={defaultValue}
    shouldUnregister={shouldUnregister}
    rules={rules}
    render={({ field: { name, value, onBlur, onChange, ref }, fieldState: { error } }) => (
      <>
        <FormControlLabel
          label={label ?? ''}
          control={
            <Checkbox
              {...checkboxProps}
              {...uiProps(ui, { sensitive })}
              id={name}
              name={name}
              checked={!!value}
              onChange={(event) => onChange(event.target.checked)}
              onBlur={onBlur}
              inputRef={ref}
            />
          }
        />
        {error?.message && <FormHelperText error>{error.message}</FormHelperText>}
      </>
    )}
  />
)
