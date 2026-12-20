"use client";

import React, { useState } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Avatar from "@mui/material/Avatar";
import AvatarGroup from "@mui/material/AvatarGroup";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Tooltip from "@mui/material/Tooltip";
import dayjs from "dayjs";
import { Draggable } from "@hello-pangea/dnd";

// Icons
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";

import type { Task, TaskTag } from "../../types";
import { useAppDispatch } from "../../store/store";
import { openEditTaskModal, showSnackbar } from "../../store/slices/uiSlice";
import { softDeleteTaskThunk } from "../../store/slices/taskSlice";

export interface TaskCardProps {
  task: Task;
  index: number;
}

const getTagStyles = (tag: TaskTag) => {
  switch (tag) {
    case "Design":
      return { bgcolor: "#EEF2FF", color: "#4F46E5" };
    case "QA":
      return { bgcolor: "#E0F2FE", color: "#0284C7" };
    case "Development":
      return { bgcolor: "#FFE4E6", color: "#E11D48" };
    case "Marketing":
      return { bgcolor: "#FEF3C7", color: "#D97706" };
    case "Product":
      return { bgcolor: "#D1FAE5", color: "#059669" };
    default:
      return { bgcolor: "#F2F4F7", color: "#344054" };
  }
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, index }) => {
  const dispatch = useAppDispatch();
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);

  const handleMenuClick = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setMenuAnchor(e.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleEdit = () => {
    handleMenuClose();
    dispatch(openEditTaskModal(task));
  };

  const handleDelete = async () => {
    handleMenuClose();
    try {
      await dispatch(softDeleteTaskThunk(task.id)).unwrap();
      dispatch(showSnackbar({ message: "Task moved to trash", severity: "info" }));
    } catch {
      dispatch(showSnackbar({ message: "Failed to delete task", severity: "error" }));
    }
  };

  const tagStyle = getTagStyles(task.tag);
  const formattedDueDate = task.dueDate ? dayjs(task.dueDate).format("DD/MM") : null;
  const firstAttachment = task.attachments && task.attachments.length > 0 ? task.attachments[0] : null;

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={handleEdit}
          sx={{
            mb: 2,
            backgroundColor: "#FFFFFF",
            borderRadius: "14px",
            border: "1px solid #EAECF0",
            boxShadow: snapshot.isDragging
              ? "0 10px 25px rgba(0,0,0,0.12)"
              : "0 1px 3px rgba(0,0,0,0.04)",
            cursor: "grab",
            transition: "box-shadow 0.2s ease, transform 0.2s ease",
            "&:hover": {
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              borderColor: "#D0D5DD",
            },
          }}
        >
          <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
            {/* Top row: Tag Pill + Menu */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mb: 1.2,
              }}
            >
              <Chip
                label={task.tag}
                size="small"
                sx={{
                  bgcolor: tagStyle.bgcolor,
                  color: tagStyle.color,
                  fontWeight: 600,
                  fontSize: "0.75rem",
                  height: 22,
                  px: 0.5,
                }}
              />
              <IconButton
                size="small"
                onClick={handleMenuClick}
                sx={{
                  color: "#98A2B3",
                  p: 0.4,
                  "&:hover": { color: "#344054", backgroundColor: "#F4F5F7" },
                }}
              >
                <MoreHorizIcon fontSize="small" />
              </IconButton>
            </Box>

            {/* Task Title */}
            <Typography
              variant="body1"
              sx={{
                fontWeight: 600,
                color: "#1D2939",
                fontSize: "0.9375rem",
                lineHeight: 1.4,
                mb: 0.8,
              }}
            >
              {task.title}
            </Typography>

            {/* Due Date */}
            {formattedDueDate && (
              <Typography
                variant="caption"
                sx={{ color: "#98A2B3", display: "block", mb: 1.2, fontSize: "0.75rem" }}
              >
                Due: {formattedDueDate}
              </Typography>
            )}

            {/* Attachment Preview (if any) */}
            {firstAttachment && (
              <Box
                sx={{
                  width: "100%",
                  height: 120,
                  borderRadius: "10px",
                  overflow: "hidden",
                  mb: 1.5,
                  backgroundColor: "#F2F4F7",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={firstAttachment.url}
                  alt={firstAttachment.name || "Attachment"}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Box>
            )}

            {/* Card Footer: Assignees + Progress Percentage */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                pt: 0.5,
                mt: 0.5,
              }}
            >
              {/* Assignee Avatars */}
              <AvatarGroup
                max={3}
                sx={{
                  "& .MuiAvatar-root": {
                    width: 24,
                    height: 24,
                    fontSize: "0.6875rem",
                    border: "2px solid #FFFFFF",
                    fontWeight: 600,
                  },
                }}
              >
                {task.assignees.map((assignee) => (
                  <Tooltip key={assignee.id || assignee.email} title={assignee.name}>
                    <Avatar src={assignee.avatarUrl} alt={assignee.name}>
                      {assignee.name?.charAt(0).toUpperCase()}
                    </Avatar>
                  </Tooltip>
                ))}
                {task.assignees.length === 0 && (
                  <Avatar sx={{ width: 24, height: 24, fontSize: "0.6875rem", bgcolor: "#F2F4F7", color: "#98A2B3" }}>
                    -
                  </Avatar>
                )}
              </AvatarGroup>

              {/* Progress Percentage */}
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: task.progress === 100 ? "#039855" : "#344054",
                  fontSize: "0.8125rem",
                }}
              >
                {task.progress}%
              </Typography>
            </Box>
          </CardContent>

          {/* Action Menu */}
          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={handleMenuClose}
            onClick={(e) => e.stopPropagation()}
            slotProps={{
              paper: {
                sx: { borderRadius: 2, minWidth: 140, border: "1px solid #EAECF0" },
              },
            }}
          >
            <MenuItem onClick={handleEdit}>
              <ListItemIcon>
                <EditOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Edit"
                slotProps={{ primary: { sx: { fontSize: "0.85rem" } } }}
              />
            </MenuItem>
            <MenuItem onClick={handleDelete} sx={{ color: "#D92D20" }}>
              <ListItemIcon sx={{ color: "#D92D20" }}>
                <DeleteOutlineOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Delete"
                slotProps={{ primary: { sx: { fontSize: "0.85rem" } } }}
              />
            </MenuItem>
          </Menu>
        </Card>
      )}
    </Draggable>
  );
};
