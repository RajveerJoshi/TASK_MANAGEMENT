import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import {
  taskApi,
  type CreateTaskParams,
  type UpdateTaskParams,
  type MoveTaskParams,
} from "../../api/taskApi";
import type { Task, TaskFilters, TaskStatus } from "../../types";

export interface TaskState {
  tasks: Task[];
  backupTasks: Task[] | null;
  filters: TaskFilters;
  isLoading: boolean;
  isExporting: boolean;
  error: string | null;
}

const initialState: TaskState = {
  tasks: [],
  backupTasks: null,
  filters: {},
  isLoading: false,
  isExporting: false,
  error: null,
};

export const fetchTasks = createAsyncThunk(
  "tasks/fetchTasks",
  async (filters: TaskFilters, { rejectWithValue }) => {
    try {
      return await taskApi.getTasks(filters);
    } catch (err: unknown) {
      return rejectWithValue(
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || "Failed to load tasks"
      );
    }
  }
);

export const createNewTask = createAsyncThunk(
  "tasks/createNewTask",
  async (params: CreateTaskParams, { rejectWithValue }) => {
    try {
      return await taskApi.createTask(params);
    } catch (err: unknown) {
      return rejectWithValue(
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || "Failed to create task"
      );
    }
  }
);

export const updateExistingTask = createAsyncThunk(
  "tasks/updateExistingTask",
  async (
    { taskId, params }: { taskId: string; params: UpdateTaskParams },
    { rejectWithValue }
  ) => {
    try {
      return await taskApi.updateTask(taskId, params);
    } catch (err: unknown) {
      return rejectWithValue(
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || "Failed to update task"
      );
    }
  }
);

export const moveTaskWithRollback = createAsyncThunk(
  "tasks/moveTaskWithRollback",
  async (
    {
      taskId,
      newStatus,
      targetOrder,
      prevOrder,
      nextOrder,
    }: {
      taskId: string;
      newStatus: TaskStatus;
      targetOrder?: number;
      prevOrder?: number | null;
      nextOrder?: number | null;
    },
    { dispatch, rejectWithValue }
  ) => {
    // 1. Optimistically update local redux state
    dispatch(
      taskSlice.actions.optimisticMove({
        taskId,
        newStatus,
        targetOrder: targetOrder ?? 1000,
      })
    );

    try {
      // 2. Perform API call in background
      const updatedTask = await taskApi.moveTask(taskId, {
        status: newStatus,
        order: targetOrder,
        prevOrder,
        nextOrder,
      });
      return updatedTask;
    } catch (err: unknown) {
      // 3. Rollback on error!
      dispatch(taskSlice.actions.rollbackMove());
      return rejectWithValue(
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || "Failed to move task. Reverting..."
      );
    }
  }
);

export const softDeleteTaskThunk = createAsyncThunk(
  "tasks/softDeleteTaskThunk",
  async (taskId: string, { rejectWithValue }) => {
    try {
      await taskApi.deleteTask(taskId);
      return taskId;
    } catch (err: unknown) {
      return rejectWithValue(
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || "Failed to delete task"
      );
    }
  }
);

export const exportTasksCsvThunk = createAsyncThunk(
  "tasks/exportTasksCsvThunk",
  async (
    { projectId, filters }: { projectId: string; filters?: Partial<TaskFilters> },
    { rejectWithValue }
  ) => {
    try {
      await taskApi.exportCsv(projectId, filters);
    } catch (err: unknown) {
      return rejectWithValue(
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || "Failed to export CSV"
      );
    }
  }
);

export const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setTaskFilters: (state, action: PayloadAction<TaskFilters>) => {
      state.filters = action.payload;
    },
    clearTaskFilters: (state) => {
      state.filters = {};
    },
    optimisticMove: (
      state,
      action: PayloadAction<{ taskId: string; newStatus: TaskStatus; targetOrder: number }>
    ) => {
      state.backupTasks = [...state.tasks];
      const task = state.tasks.find((t) => t.id === action.payload.taskId);
      if (task) {
        task.status = action.payload.newStatus;
        task.order = action.payload.targetOrder;
        state.tasks.sort((a, b) => a.order - b.order);
      }
    },
    rollbackMove: (state) => {
      if (state.backupTasks) {
        state.tasks = state.backupTasks;
        state.backupTasks = null;
      }
    },
    clearTaskError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchTasks
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchTasks.fulfilled, (state, action: PayloadAction<Task[]>) => {
        state.tasks = action.payload;
        state.backupTasks = null;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || "Failed to fetch tasks";
      });

    // createNewTask
    builder.addCase(createNewTask.fulfilled, (state, action: PayloadAction<Task>) => {
      state.tasks.push(action.payload);
      state.tasks.sort((a, b) => a.order - b.order);
    });

    // updateExistingTask
    builder.addCase(updateExistingTask.fulfilled, (state, action: PayloadAction<Task>) => {
      const index = state.tasks.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = action.payload;
        state.tasks.sort((a, b) => a.order - b.order);
      }
    });

    // moveTaskWithRollback
    builder
      .addCase(moveTaskWithRollback.fulfilled, (state, action: PayloadAction<Task>) => {
        state.backupTasks = null;
        const index = state.tasks.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
          state.tasks.sort((a, b) => a.order - b.order);
        }
      })
      .addCase(moveTaskWithRollback.rejected, (state, action) => {
        state.error = (action.payload as string) || "Failed to move task";
      });

    // softDeleteTaskThunk
    builder.addCase(softDeleteTaskThunk.fulfilled, (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    });

    // exportTasksCsvThunk
    builder
      .addCase(exportTasksCsvThunk.pending, (state) => {
        state.isExporting = true;
      })
      .addCase(exportTasksCsvThunk.fulfilled, (state) => {
        state.isExporting = false;
      })
      .addCase(exportTasksCsvThunk.rejected, (state) => {
        state.isExporting = false;
      });
  },
});

export const { setTaskFilters, clearTaskFilters, optimisticMove, rollbackMove, clearTaskError } =
  taskSlice.actions;
export default taskSlice.reducer;
