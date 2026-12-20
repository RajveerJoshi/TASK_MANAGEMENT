"use client";

import React, { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { Droppable } from "@hello-pangea/dnd";

// Icons
import AddIcon from "@mui/icons-material/Add";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";

import type { Task, TaskStatus } from "../../types";
import { TaskCard } from "./TaskCard";
import { useAppDispatch } from "../../store/store";
import { openCreateTaskModal } from "../../store/slices/uiSlice";

export interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  accentColor?: string;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  status,
  title,
  tasks,
  accentColor = "#344054",
}) => {
  const dispatch = useAppDispatch();
  const [colMenuAnchor, setColMenuAnchor] = useState<null | HTMLElement>(null);

  const handleAddTask = () => {
    dispatch(openCreateTaskModal(status));
  };

  return (
    <Box
      sx={{
        width: { xs: 290, sm: 310, md: 320 },
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        maxHeight: "calc(100vh - 180px)",
      }}
    >
      {/* Column Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2,
          px: 1,
        }}
      >
        {/* Title + Count */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 700,
              color: accentColor,
              fontSize: "0.9375rem",
              letterSpacing: "-0.01em",
            }}
          >
            {title}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: "#667085",
              fontWeight: 500,
              fontSize: "0.875rem",
            }}
          >
            ({tasks.length})
          </Typography>
        </Box>

        {/* Column Actions: ... & + Button */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
          <IconButton
            size="small"
            onClick={(e) => setColMenuAnchor(e.currentTarget)}
            sx={{ color: "#98A2B3", "&:hover": { color: "#344054" } }}
          >
            <MoreHorizIcon fontSize="small" />
          </IconButton>

          <IconButton
            size="small"
            onClick={handleAddTask}
            sx={{
              width: 26,
              height: 26,
              backgroundColor: "#1D2939",
              color: "#FFFFFF",
              "&:hover": { backgroundColor: "#344054" },
            }}
          >
            <AddIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      </Box>

      {/* Column Action Menu */}
      <Menu
        anchorEl={colMenuAnchor}
        open={Boolean(colMenuAnchor)}
        onClose={() => setColMenuAnchor(null)}
        slotProps={{
          paper: {
            sx: { borderRadius: 2, minWidth: 150, border: "1px solid #EAECF0" },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            setColMenuAnchor(null);
            handleAddTask();
          }}
          sx={{ fontSize: "0.85rem" }}
        >
          Add Task
        </MenuItem>
      </Menu>

      {/* Droppable Card List */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <Box
            ref={provided.innerRef}
            {...provided.droppableProps}
            sx={{
              flexGrow: 1,
              overflowY: "auto",
              pr: 0.5,
              borderRadius: "14px",
              backgroundColor: snapshot.isDraggingOver ? "#F2F4F7" : "transparent",
              transition: "background-color 0.2s ease",
              minHeight: 200,
              // Sleek scrollbar
              "&::-webkit-scrollbar": { width: 5 },
              "&::-webkit-scrollbar-track": { background: "transparent" },
              "&::-webkit-scrollbar-thumb": {
                background: "#E4E7EC",
                borderRadius: 4,
              },
            }}
          >
            {tasks.map((task, index) => (
              <TaskCard key={task.id} task={task} index={index} />
            ))}
            {provided.placeholder}

            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <Box
                sx={{
                  border: "2px dashed #E4E7EC",
                  borderRadius: "14px",
                  py: 4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#98A2B3",
                  fontSize: "0.85rem",
                }}
              >
                No tasks
              </Box>
            )}
          </Box>
        )}
      </Droppable>
    </Box>
  );
};
