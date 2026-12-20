import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Task, TaskStatus } from "../../types";

export type BoardViewTab = "Overview" | "Lists" | "Board" | "Timeline" | "Files";

export interface SnackbarState {
  open: boolean;
  message: string;
  severity: "success" | "error" | "info" | "warning";
}

export interface UIState {
  mobileDrawerOpen: boolean;
  activeTab: BoardViewTab;
  isTaskModalOpen: boolean;
  editingTask: Task | null;
  defaultStatusForNewTask: TaskStatus;
  isProjectModalOpen: boolean;
  isMemberModalOpen: boolean;
  isAuthModalOpen: boolean;
  authModalMode: "login" | "register";
  snackbar: SnackbarState;
}

const initialState: UIState = {
  mobileDrawerOpen: false,
  activeTab: "Lists",
  isTaskModalOpen: false,
  editingTask: null,
  defaultStatusForNewTask: "todo",
  isProjectModalOpen: false,
  isMemberModalOpen: false,
  isAuthModalOpen: false,
  authModalMode: "login",
  snackbar: {
    open: false,
    message: "",
    severity: "info",
  },
};

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setMobileDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.mobileDrawerOpen = action.payload;
    },
    setActiveTab: (state, action: PayloadAction<BoardViewTab>) => {
      state.activeTab = action.payload;
    },
    openCreateTaskModal: (state, action: PayloadAction<TaskStatus | undefined>) => {
      state.editingTask = null;
      state.defaultStatusForNewTask = action.payload || "todo";
      state.isTaskModalOpen = true;
    },
    openEditTaskModal: (state, action: PayloadAction<Task>) => {
      state.editingTask = action.payload;
      state.isTaskModalOpen = true;
    },
    closeTaskModal: (state) => {
      state.isTaskModalOpen = false;
      state.editingTask = null;
    },
    setProjectModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isProjectModalOpen = action.payload;
    },
    setMemberModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isMemberModalOpen = action.payload;
    },
    openAuthModal: (state, action: PayloadAction<"login" | "register" | undefined>) => {
      state.authModalMode = action.payload || "login";
      state.isAuthModalOpen = true;
    },
    closeAuthModal: (state) => {
      state.isAuthModalOpen = false;
    },
    setAuthModalMode: (state, action: PayloadAction<"login" | "register">) => {
      state.authModalMode = action.payload;
    },
    showSnackbar: (
      state,
      action: PayloadAction<{ message: string; severity?: SnackbarState["severity"] }>
    ) => {
      state.snackbar = {
        open: true,
        message: action.payload.message,
        severity: action.payload.severity || "info",
      };
    },
    closeSnackbar: (state) => {
      state.snackbar.open = false;
    },
  },
});

export const {
  setMobileDrawerOpen,
  setActiveTab,
  openCreateTaskModal,
  openEditTaskModal,
  closeTaskModal,
  setProjectModalOpen,
  setMemberModalOpen,
  openAuthModal,
  closeAuthModal,
  setAuthModalMode,
  showSnackbar,
  closeSnackbar,
} = uiSlice.actions;

export default uiSlice.reducer;
