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
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import ListItemText from "@mui/material/ListItemText";
import Avatar from "@mui/material/Avatar";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import CloseIcon from "@mui/icons-material/Close";

import { Formik, Form } from "formik";
import * as Yup from "yup";

import { FormikTextField } from "../common/FormikTextField";
import { FormikSelectField } from "../common/FormikSelectField";
import { useAppDispatch, useAppSelector } from "../../store/store";
import { setMemberModalOpen, showSnackbar } from "../../store/slices/uiSlice";
import { addMemberThunk } from "../../store/slices/projectSlice";

const inviteValidationSchema = Yup.object().shape({
  email: Yup.string().trim().email("Invalid email address").required("Email is required"),
  role: Yup.string().oneOf(["admin", "member"]).required("Role is required"),
});

export const MemberModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isMemberModalOpen } = useAppSelector((state) => state.ui);
  const { activeProject } = useAppSelector((state) => state.projects);

  const members = activeProject?.members || [];

  const handleInviteSubmit = async (
    values: { email: string; role: "admin" | "member" },
    { resetForm, setSubmitting }: { resetForm: () => void; setSubmitting: (b: boolean) => void }
  ) => {
    if (!activeProject) return;

    try {
      await dispatch(
        addMemberThunk({
          projectId: activeProject.id,
          email: values.email,
          role: values.role,
        })
      ).unwrap();
      dispatch(showSnackbar({ message: "Team member added successfully!", severity: "success" }));
      resetForm();
    } catch {
      dispatch(showSnackbar({ message: "Failed to add team member", severity: "error" }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isMemberModalOpen}
      onClose={() => dispatch(setMemberModalOpen(false))}
      maxWidth="sm"
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: "16px", p: 1 } } }}
    >
      <DialogTitle component="div" sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Project Members ({members.length})
        </Typography>
        <IconButton
          size="small"
          onClick={() => dispatch(setMemberModalOpen(false))}
          sx={{ color: "#98A2B3" }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {/* Invite Form using Formik + Yup */}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5, color: "#1D2939" }}>
            Add Team Member
          </Typography>
          <Formik
            initialValues={{ email: "", role: "member" as "admin" | "member" }}
            validationSchema={inviteValidationSchema}
            onSubmit={handleInviteSubmit}
          >
            {({ isSubmitting }) => (
              <Form>
                <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
                  <Box sx={{ flexGrow: 1 }}>
                    <FormikTextField
                      name="email"
                      label="User Email"
                      placeholder="colleague@example.com"
                      required
                    />
                  </Box>
                  <Box sx={{ width: 130 }}>
                    <FormikSelectField
                      name="role"
                      label="Role"
                      options={[
                        { label: "Member", value: "member" },
                        { label: "Admin", value: "admin" },
                      ]}
                    />
                  </Box>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting}
                    sx={{
                      height: 40,
                      backgroundColor: "#101828",
                      color: "#FFFFFF",
                      "&:hover": { backgroundColor: "#1F2937" },
                      whiteSpace: "nowrap",
                    }}
                  >
                    {isSubmitting ? <CircularProgress size={16} color="inherit" /> : "Invite"}
                  </Button>
                </Box>
              </Form>
            )}
          </Formik>
        </Box>

        <Divider />

        {/* Existing Members List */}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: "#1D2939" }}>
            Current Members
          </Typography>
          <List sx={{ p: 0 }}>
            {members.map((m) => (
              <ListItem
                key={m.userId.id || m.userId.email}
                sx={{
                  px: 1.5,
                  py: 1,
                  borderRadius: "10px",
                  "&:hover": { backgroundColor: "#F9FAFB" },
                }}
              >
                <ListItemAvatar>
                  <Avatar
                    src={m.userId.avatarUrl}
                    alt={m.userId.name}
                    sx={{ width: 36, height: 36, bgcolor: "#5E48E8" }}
                  >
                    {m.userId.name?.charAt(0).toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {m.userId.name}
                    </Typography>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary">
                      {m.userId.email}
                    </Typography>
                  }
                />
                <Chip
                  label={m.role}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    textTransform: "capitalize",
                    backgroundColor: m.role === "owner" ? "#F4F3FF" : "#F2F4F7",
                    color: m.role === "owner" ? "#5E48E8" : "#344054",
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button
          variant="outlined"
          onClick={() => dispatch(setMemberModalOpen(false))}
          sx={{ borderColor: "#EAECF0", color: "#344054" }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
