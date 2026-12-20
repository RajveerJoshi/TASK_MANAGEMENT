"use client";

import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import CloseIcon from "@mui/icons-material/Close";

import { Formik, Form } from "formik";
import * as Yup from "yup";

import { FormikTextField } from "../common/FormikTextField";
import { useAppDispatch, useAppSelector } from "../../store/store";
import {
  closeAuthModal,
  setAuthModalMode,
  showSnackbar,
} from "../../store/slices/uiSlice";
import { loginUser, registerUser } from "../../store/slices/authSlice";
import { fetchProjects } from "../../store/slices/projectSlice";

const loginSchema = Yup.object().shape({
  email: Yup.string().trim().email("Invalid email").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

const registerSchema = Yup.object().shape({
  name: Yup.string().trim().required("Name is required").min(2),
  email: Yup.string().trim().email("Invalid email").required("Email is required"),
  password: Yup.string().required("Password is required").min(6, "Min 6 characters"),
});

export const AuthModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthModalOpen, authModalMode } = useAppSelector((state) => state.ui);
  const isLogin = authModalMode === "login";

  const handleDemoLogin = async () => {
    try {
      await dispatch(
        loginUser({
          email: "alex@example.com",
          password: "Password123!",
        })
      ).unwrap();
      await dispatch(fetchProjects());
      dispatch(showSnackbar({ message: "Signed in as Alex Morgan!", severity: "success" }));
      dispatch(closeAuthModal());
    } catch {
      dispatch(showSnackbar({ message: "Demo login failed", severity: "error" }));
    }
  };

  const handleSubmit = async (
    values: { name?: string; email: string; password: string },
    { setSubmitting }: { setSubmitting: (b: boolean) => void }
  ) => {
    try {
      if (isLogin) {
        await dispatch(
          loginUser({
            email: values.email,
            password: values.password,
          })
        ).unwrap();
        dispatch(showSnackbar({ message: "Welcome back!", severity: "success" }));
      } else {
        await dispatch(
          registerUser({
            name: values.name || "New User",
            email: values.email,
            password: values.password,
          })
        ).unwrap();
        dispatch(showSnackbar({ message: "Account created!", severity: "success" }));
      }

      await dispatch(fetchProjects());
      dispatch(closeAuthModal());
    } catch (err: unknown) {
      dispatch(
        showSnackbar({
          message: typeof err === "string" ? err : "Authentication failed",
          severity: "error",
        })
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isAuthModalOpen}
      onClose={() => dispatch(closeAuthModal())}
      maxWidth="xs"
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: "16px", p: 1 } } }}
    >
      <DialogTitle component="div" sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {isLogin ? "Sign In" : "Create Account"}
        </Typography>
        <IconButton
          size="small"
          onClick={() => dispatch(closeAuthModal())}
          sx={{ color: "#98A2B3" }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Formik
        initialValues={{ name: "", email: "", password: "" }}
        validationSchema={isLogin ? loginSchema : registerSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form>
            <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {!isLogin && (
                <FormikTextField
                  name="name"
                  label="Full Name"
                  placeholder="e.g. Alex Morgan"
                  required
                />
              )}
              <FormikTextField
                name="email"
                label="Email"
                type="email"
                placeholder="alex@example.com"
                required
              />
              <FormikTextField
                name="password"
                label="Password"
                type="password"
                placeholder="••••••••"
                required
              />

              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                fullWidth
                sx={{
                  mt: 1,
                  py: 1,
                  backgroundColor: "#5E48E8",
                  color: "#FFFFFF",
                  "&:hover": { backgroundColor: "#4732C7" },
                }}
              >
                {isSubmitting ? (
                  <CircularProgress size={20} color="inherit" />
                ) : isLogin ? (
                  "Sign In"
                ) : (
                  "Register"
                )}
              </Button>

              <Divider sx={{ my: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  OR
                </Typography>
              </Divider>

              <Button
                variant="outlined"
                fullWidth
                onClick={handleDemoLogin}
                sx={{
                  borderColor: "#D0D5DD",
                  color: "#344054",
                  fontWeight: 600,
                  "&:hover": { borderColor: "#98A2B3", backgroundColor: "#F9FAFB" },
                }}
              >
                🚀 One-Click Demo Sign In (Alex)
              </Button>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 1.5, justifyContent: "center" }}>
              <Button
                size="small"
                onClick={() => dispatch(setAuthModalMode(isLogin ? "register" : "login"))}
                sx={{ color: "#5E48E8", fontWeight: 600 }}
              >
                {isLogin
                  ? "Don't have an account? Sign up"
                  : "Already have an account? Sign in"}
              </Button>
            </DialogActions>
          </Form>
        )}
      </Formik>
    </Dialog>
  );
};
