"use client";

import React from "react";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { useAppDispatch, useAppSelector } from "../../store/store";
import { closeSnackbar } from "../../store/slices/uiSlice";

export const GlobalSnackbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { snackbar } = useAppSelector((state) => state.ui);

  return (
    <Snackbar
      open={snackbar.open}
      autoHideDuration={4000}
      onClose={() => dispatch(closeSnackbar())}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
    >
      <Alert
        onClose={() => dispatch(closeSnackbar())}
        severity={snackbar.severity}
        variant="filled"
        sx={{ width: "100%", borderRadius: "10px", fontWeight: 500 }}
      >
        {snackbar.message}
      </Alert>
    </Snackbar>
  );
};
