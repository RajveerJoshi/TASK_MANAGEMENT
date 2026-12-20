"use client";

import React, { useMemo } from "react";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";

import type { Task, TaskStatus } from "../../types";
import { KanbanColumn } from "./KanbanColumn";
import { useAppDispatch, useAppSelector } from "../../store/store";
import { moveTaskWithRollback } from "../../store/slices/taskSlice";
import { openCreateTaskModal } from "../../store/slices/uiSlice";

interface ColumnDef {
  status: TaskStatus;
  title: string;
  accentColor: string;
}

const COLUMNS: ColumnDef[] = [
  { status: "todo", title: "To Do", accentColor: "#101828" },
  { status: "in_progress", title: "In Progress", accentColor: "#2563EB" },
  { status: "in_review", title: "In review", accentColor: "#D97706" },
  { status: "done", title: "Done", accentColor: "#059669" },
  { status: "on_hold", title: "On Hold", accentColor: "#7C3AED" },
];

export const KanbanBoard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { tasks, isLoading } = useAppSelector((state) => state.tasks);
  const { activeProject } = useAppSelector((state) => state.projects);

  // Group tasks by column status
  const tasksByColumn = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
      on_hold: [],
    };

    tasks.forEach((task) => {
      if (map[task.status]) {
        map[task.status].push(task);
      }
    });

    // Ensure sorted by order
    Object.keys(map).forEach((key) => {
      map[key as TaskStatus].sort((a, b) => a.order - b.order);
    });

    return map;
  }, [tasks]);

  const handleDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const sourceStatus = source.droppableId as TaskStatus;
    const destStatus = destination.droppableId as TaskStatus;

    // Get current list of tasks in destination column
    const destList = [...(tasksByColumn[destStatus] || [])];

    // If moving within the same column, remove the dragged item first
    if (sourceStatus === destStatus) {
      destList.splice(source.index, 1);
    }

    let targetOrder = 1000;
    let prevOrder: number | null = null;
    let nextOrder: number | null = null;

    if (destList.length === 0) {
      targetOrder = 1000;
    } else if (destination.index === 0) {
      // Placed at top
      nextOrder = destList[0].order;
      targetOrder = nextOrder <= 0 ? nextOrder - 1000 : nextOrder / 2;
    } else if (destination.index >= destList.length) {
      // Placed at bottom
      prevOrder = destList[destList.length - 1].order;
      targetOrder = prevOrder + 1000;
    } else {
      // Placed between two tasks
      prevOrder = destList[destination.index - 1].order;
      nextOrder = destList[destination.index].order;
      targetOrder = (prevOrder + nextOrder) / 2;
    }

    // Optimistically update & send to server with rollback support
    dispatch(
      moveTaskWithRollback({
        taskId: draggableId,
        newStatus: destStatus,
        targetOrder,
        prevOrder,
        nextOrder,
      })
    );
  };

  if (!activeProject) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
          gap: 2,
        }}
      >
        <Typography variant="h6" color="text.secondary">
          No project selected
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Create or choose a project from the top menu to view the Kanban board.
        </Typography>
      </Box>
    );
  }

  if (isLoading && tasks.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
        }}
      >
        <CircularProgress sx={{ color: "#5E48E8" }} />
      </Box>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Box
        sx={{
          display: "flex",
          gap: 3,
          p: { xs: 2, sm: 3, md: 4 },
          overflowX: "auto",
          minHeight: "calc(100vh - 160px)",
          // Soft custom scrollbar
          "&::-webkit-scrollbar": { height: 8 },
          "&::-webkit-scrollbar-track": { background: "transparent" },
          "&::-webkit-scrollbar-thumb": {
            background: "#D0D5DD",
            borderRadius: 4,
          },
        }}
      >
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.status}
            status={col.status}
            title={col.title}
            accentColor={col.accentColor}
            tasks={tasksByColumn[col.status] || []}
          />
        ))}
      </Box>
    </DragDropContext>
  );
};
