"use client";

import React from "react";
import { useField, useFormikContext } from "formik";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Slider from "@mui/material/Slider";

export interface FormikSliderFieldProps {
  name: string;
  label: string;
  min?: number;
  max?: number;
  step?: number;
}

export const FormikSliderField: React.FC<FormikSliderFieldProps> = ({
  name,
  label,
  min = 0,
  max = 100,
  step = 5,
}) => {
  const [field] = useField(name);
  const { setFieldValue } = useFormikContext();

  const currentValue = typeof field.value === "number" ? field.value : 0;

  return (
    <Box sx={{ width: "100%", mt: 1 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
          {label}
        </Typography>
        <Typography variant="caption" color="text.primary" sx={{ fontWeight: 600 }}>
          {currentValue}%
        </Typography>
      </Box>
      <Slider
        value={currentValue}
        min={min}
        max={max}
        step={step}
        onChange={(_, val) => setFieldValue(name, val)}
        valueLabelDisplay="auto"
        size="small"
      />
    </Box>
  );
};
