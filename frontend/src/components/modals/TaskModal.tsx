"use client";

import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Checkbox from "@mui/material/Checkbox";
import ListItemText from "@mui/material/ListItemText";
import CircularProgress from "@mui/material/CircularProgress";
import CloseIcon from "@mui/icons-material/Close";

import { Formik, Form } from "formik";
import * as Yup from "yup";

import { FormikTextField } from "../common/FormikTextField";
import { FormikSelectField } from "../common/FormikSelectField";
import { FormikDatePicker } from "../common/FormikDatePicker";
import { FormikSliderField } from "../common/FormikSliderField";

import { useAppDispatch, useAppSelector } from "../../store/store";
import { closeTaskModal, showSnackbar } from "../../store/slices/uiSlice";
import { createNewTask, updateExistingTask } from "../../store/slices/taskSlice";
import type { TaskStatus, TaskTag } from "../../types";

const validationSchema = Yup.object().shape({
  title: Yup.string().trim().required("Title is required").max(250, "Title is too long"),
  status: Yup.string().required("Status is required"),
  tag: Yup.string().required("Tag is required"),
  progress: Yup.number().min(0).max(100).required(),
  dueDate: Yup.string().nullable(),
  description: Yup.string().max(2000, "Description is too long"),
  attachmentUrl: Yup.string().optional(),
});

export const TaskModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isTaskModalOpen, editingTask, defaultStatusForNewTask } = useAppSelector(
    (state) => state.ui
  );
  const { activeProject } = useAppSelector((state) => state.projects);

  const isEditing = Boolean(editingTask);
  const members = activeProject?.members || [];

  const initialValues = {
    title: editingTask?.title || "",
    description: editingTask?.description || "",
    status: (editingTask?.status || defaultStatusForNewTask || "todo") as TaskStatus,
    tag: (editingTask?.tag || "Development") as TaskTag,
    progress: editingTask?.progress != null ? editingTask.progress : 0,
    dueDate: editingTask?.dueDate || null,
    assignees: editingTask?.assignees ? editingTask.assignees.map((a) => a.id) : [],
    attachmentUrl: editingTask?.attachments?.[0]?.url || "",
  };

  const handleSubmit = async (
    values: typeof initialValues,
    { setSubmitting }: { setSubmitting: (b: boolean) => void }
  ) => {
    if (!activeProject) {
      dispatch(showSnackbar({ message: "No active project", severity: "error" }));
      return;
    }

    try {
      const attachments = values.attachmentUrl
        ? [{ url: values.attachmentUrl, name: "Attachment" }]
        : [];

      if (isEditing && editingTask) {
        await dispatch(
          updateExistingTask({
            taskId: editingTask.id,
            params: {
              title: values.title,
              description: values.description,
              status: values.status,
              tag: values.tag,
              progress: values.progress,
              dueDate: values.dueDate,
              assignees: values.assignees,
              attachments,
            },
          })
        ).unwrap();
        dispatch(showSnackbar({ message: "Task updated successfully", severity: "success" }));
      } else {
        await dispatch(
          createNewTask({
            projectId: activeProject.id,
            title: values.title,
            description: values.description,
            status: values.status,
            tag: values.tag,
            progress: values.progress,
            dueDate: values.dueDate,
            assignees: values.assignees,
            attachments,
          })
        ).unwrap();
        dispatch(showSnackbar({ message: "Task created successfully", severity: "success" }));
      }

      dispatch(closeTaskModal());
    } catch {
      dispatch(
        showSnackbar({
          message: isEditing ? "Failed to update task" : "Failed to create task",
          severity: "error",
        })
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isTaskModalOpen}
      onClose={() => dispatch(closeTaskModal())}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: "16px",
            p: 1,
          },
        },
      }}
    >
      <DialogTitle component="div" sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {isEditing ? "Edit Task" : "Create New Task"}
        </Typography>
        <IconButton size="small" onClick={() => dispatch(closeTaskModal())} sx={{ color: "#98A2B3" }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting, values, setFieldValue }) => (
          <Form>
            <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
              {/* Title */}
              <FormikTextField
                name="title"
                label="Task Title"
                placeholder="e.g. Design Mobile App Interface"
                required
              />

              {/* Status and Tag */}
              <Box sx={{ display: "flex", gap: 2 }}>
                <FormikSelectField
                  name="status"
                  label="Status"
                  options={[
                    { label: "To Do", value: "todo" },
                    { label: "In Progress", value: "in_progress" },
                    { label: "In review", value: "in_review" },
                    { label: "Done", value: "done" },
                    { label: "On Hold", value: "on_hold" },
                  ]}
                />
                <FormikSelectField
                  name="tag"
                  label="Category / Tag"
                  options={[
                    { label: "Design", value: "Design" },
                    { label: "QA", value: "QA" },
                    { label: "Development", value: "Development" },
                    { label: "Marketing", value: "Marketing" },
                    { label: "Product", value: "Product" },
                    { label: "Other", value: "Other" },
                  ]}
                />
              </Box>

              {/* Due Date & Assignees */}
              <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                <FormikDatePicker name="dueDate" label="Due Date" />

                {/* Assignees Multiselect */}
                <FormControl fullWidth size="small">
                  <InputLabel id="assignees-label">Assignees</InputLabel>
                  <Select
                    labelId="assignees-label"
                    multiple
                    value={values.assignees}
                    onChange={(e) => setFieldValue("assignees", e.target.value)}
                    renderValue={(selected) => {
                      const selectedNames = members
                        .filter((m) => (selected as string[]).includes(m.userId.id))
                        .map((m) => m.userId.name);
                      return selectedNames.length > 0 ? selectedNames.join(", ") : "None";
                    }}
                    label="Assignees"
                  >
                    {members.map((m) => (
                      <MenuItem key={m.userId.id} value={m.userId.id}>
                        <Checkbox checked={values.assignees.indexOf(m.userId.id) > -1} size="small" />
                        <ListItemText primary={m.userId.name} secondary={m.role} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              {/* Progress Slider */}
              <FormikSliderField name="progress" label="Progress" />

              {/* Attachment URL */}
              <FormikTextField
                name="attachmentUrl"
                label="Attachment Image URL"
                placeholder="https://images.unsplash.com/..."
              />

              {/* Description */}
              <FormikTextField
                name="description"
                label="Description"
                placeholder="Add context, acceptance criteria, or notes..."
                multiline
                rows={3}
              />
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button
                variant="outlined"
                onClick={() => dispatch(closeTaskModal())}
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
                {isSubmitting ? (
                  <CircularProgress size={20} color="inherit" />
                ) : isEditing ? (
                  "Save Changes"
                ) : (
                  "Create Task"
                )}
              </Button>
            </DialogActions>
          </Form>
        )}
      </Formik>
    </Dialog>
  );
};
