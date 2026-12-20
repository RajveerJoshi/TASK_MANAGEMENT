"use client";

import React from "react";
import { useField, useFormikContext } from "formik";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { type Dayjs } from "dayjs";

export interface FormikDatePickerProps {
  name: string;
  label: string;
}

export const FormikDatePicker: React.FC<FormikDatePickerProps> = ({ name, label }) => {
  const [field, meta] = useField(name);
  const { setFieldValue } = useFormikContext();

  const value: Dayjs | null = field.value ? dayjs(field.value) : null;
  const hasError = Boolean(meta.touched && meta.error);

  return (
    <DatePicker
      label={label}
      value={value}
      onChange={(newValue) => {
        setFieldValue(name, newValue ? newValue.toISOString() : null);
      }}
      slotProps={{
        textField: {
          size: "small",
          fullWidth: true,
          error: hasError,
          helperText: hasError ? meta.error : undefined,
        },
      }}
    />
  );
};
