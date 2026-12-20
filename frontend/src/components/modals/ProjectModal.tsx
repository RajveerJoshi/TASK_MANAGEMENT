"use client";

import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";
import CloseIcon from "@mui/icons-material/Close";

import { Formik, Form } from "formik";
import * as Yup from "yup";

import { FormikTextField } from "../common/FormikTextField";
import { useAppDispatch, useAppSelector } from "../../store/store";
import { setProjectModalOpen, showSnackbar } from "../../store/slices/uiSlice";
import { createNewProject } from "../../store/slices/projectSlice";

const validationSchema = Yup.object().shape({
  name: Yup.string().trim().required("Project name is required").max(120),
  description: Yup.string().trim().max(500),
});

export const ProjectModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isProjectModalOpen } = useAppSelector((state) => state.ui);

  const handleSubmit = async (
    values: { name: string; description: string },
    { setSubmitting }: { setSubmitting: (b: boolean) => void }
  ) => {
    try {
      await dispatch(createNewProject(values)).unwrap();
      dispatch(showSnackbar({ message: "Project created successfully!", severity: "success" }));
      dispatch(setProjectModalOpen(false));
    } catch {
      dispatch(showSnackbar({ message: "Failed to create project", severity: "error" }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isProjectModalOpen}
      onClose={() => dispatch(setProjectModalOpen(false))}
      maxWidth="xs"
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: "16px", p: 1 } } }}
    >
      <DialogTitle component="div" sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Create Project
        </Typography>
        <IconButton
          size="small"
          onClick={() => dispatch(setProjectModalOpen(false))}
          sx={{ color: "#98A2B3" }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Formik
        initialValues={{ name: "", description: "" }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form>
            <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <FormikTextField
                name="name"
                label="Project Name"
                placeholder="e.g. Mobile App Redesign"
                required
              />
              <FormikTextField
                name="description"
                label="Description"
                placeholder="Short summary of this workspace..."
                multiline
                rows={3}
              />
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button
                variant="outlined"
                onClick={() => dispatch(setProjectModalOpen(false))}
                sx={{ borderColor: "#EAECF0", color: "#344054" }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                sx={{
                  backgroundColor: "#5E48E8",
                  color: "#FFFFFF",
                  "&:hover": { backgroundColor: "#4732C7" },
                }}
              >
                {isSubmitting ? <CircularProgress size={20} color="inherit" /> : "Create Project"}
              </Button>
            </DialogActions>
          </Form>
        )}
      </Formik>
    </Dialog>
  );
};
