"use client";

import React from "react";
import { useField } from "formik";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select, { type SelectProps } from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormHelperText from "@mui/material/FormHelperText";

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface FormikSelectFieldProps extends Omit<SelectProps, "name"> {
  name: string;
  label: string;
  options: SelectOption[];
  helperText?: string;
}

export const FormikSelectField: React.FC<FormikSelectFieldProps> = ({
  name,
  label,
  options,
  helperText,
  ...props
}) => {
  const [field, meta] = useField(name);
  const hasError = Boolean(meta.touched && meta.error);
  const labelId = `${name}-select-label`;

  return (
    <FormControl fullWidth size="small" error={hasError}>
      <InputLabel id={labelId}>{label}</InputLabel>
      <Select
        {...field}
        {...props}
        labelId={labelId}
        label={label}
      >
        {options.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
      {(hasError || helperText) && (
        <FormHelperText>{hasError ? meta.error : helperText}</FormHelperText>
      )}
    </FormControl>
  );
};
