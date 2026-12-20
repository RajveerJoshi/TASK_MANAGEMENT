"use client";

import React from "react";
import { useField } from "formik";
import TextField, { type TextFieldProps } from "@mui/material/TextField";

export interface FormikTextFieldProps extends Omit<TextFieldProps, "name"> {
  name: string;
}

export const FormikTextField: React.FC<FormikTextFieldProps> = ({
  name,
  helperText,
  ...props
}) => {
  const [field, meta] = useField(name);
  const hasError = Boolean(meta.touched && meta.error);

  return (
    <TextField
      {...field}
      {...props}
      error={hasError}
      helperText={hasError ? meta.error : helperText}
      fullWidth
      variant="outlined"
      size="small"
    />
  );
};
