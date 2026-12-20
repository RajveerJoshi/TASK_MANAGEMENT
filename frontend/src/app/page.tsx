"use client";

import React, { useEffect } from "react";
import Box from "@mui/material/Box";
import { Sidebar } from "../components/layout/Sidebar";
import { TopHeader } from "../components/layout/TopHeader";
import { TabsHeader } from "../components/layout/TabsHeader";
import { KanbanBoard } from "../components/kanban/KanbanBoard";
import { TaskModal } from "../components/modals/TaskModal";
import { ProjectModal } from "../components/modals/ProjectModal";
import { MemberModal } from "../components/modals/MemberModal";
import { AuthModal } from "../components/modals/AuthModal";
import { GlobalSnackbar } from "../components/common/GlobalSnackbar";

import { useAppDispatch, useAppSelector } from "../store/store";
import { fetchCurrentUser } from "../store/slices/authSlice";
import { fetchProjects } from "../store/slices/projectSlice";
import { fetchTasks } from "../store/slices/taskSlice";

export default function KanbanPage() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading: authLoading } = useAppSelector((state) => state.auth);
  const { activeProject } = useAppSelector((state) => state.projects);
  const { filters } = useAppSelector((state) => state.tasks);

  // Check user session on mount
  useEffect(() => {
    dispatch(fetchCurrentUser())
      .unwrap()
      .then(() => {
        dispatch(fetchProjects());
      })
      .catch(() => {
        // Not authenticated yet, still fetch projects or wait for login
        dispatch(fetchProjects());
      });
  }, [dispatch]);

  // When activeProject changes or filters change, fetch tasks
  useEffect(() => {
    if (activeProject?.id) {
      dispatch(
        fetchTasks({
          ...filters,
          projectId: activeProject.id,
        })
      );
    }
  }, [dispatch, activeProject?.id, filters]);

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "#F8F9FA",
        color: "#1D2939",
      }}
    >
      {/* Slim Icon Sidebar / Mobile Drawer */}
      <Sidebar />

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          overflow: "hidden",
        }}
      >
        {/* Top Header */}
        <TopHeader />

        {/* Sub-Navigation Tabs & View Selector */}
        <TabsHeader />

        {/* Kanban Board with Columns and Cards */}
        <KanbanBoard />
      </Box>

      {/* Global Modals & Notifications */}
      <TaskModal />
      <ProjectModal />
      <MemberModal />
      <AuthModal />
      <GlobalSnackbar />
    </Box>
  );
}
