import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { projectApi, type CreateProjectParams, type UpdateProjectParams } from "../../api/projectApi";
import type { Project } from "../../types";

export interface ProjectState {
  projects: Project[];
  activeProject: Project | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ProjectState = {
  projects: [],
  activeProject: null,
  isLoading: false,
  error: null,
};

export const fetchProjects = createAsyncThunk(
  "projects/fetchProjects",
  async (_, { rejectWithValue }) => {
    try {
      return await projectApi.getProjects();
    } catch (err: unknown) {
      return rejectWithValue(
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || "Failed to fetch projects"
      );
    }
  }
);

export const createNewProject = createAsyncThunk(
  "projects/createNewProject",
  async (params: CreateProjectParams, { rejectWithValue }) => {
    try {
      return await projectApi.createProject(params);
    } catch (err: unknown) {
      return rejectWithValue(
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || "Failed to create project"
      );
    }
  }
);

export const updateExistingProject = createAsyncThunk(
  "projects/updateExistingProject",
  async (
    { projectId, params }: { projectId: string; params: UpdateProjectParams },
    { rejectWithValue }
  ) => {
    try {
      return await projectApi.updateProject(projectId, params);
    } catch (err: unknown) {
      return rejectWithValue(
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || "Failed to update project"
      );
    }
  }
);

export const deleteProjectThunk = createAsyncThunk(
  "projects/deleteProjectThunk",
  async (projectId: string, { rejectWithValue }) => {
    try {
      await projectApi.deleteProject(projectId);
      return projectId;
    } catch (err: unknown) {
      return rejectWithValue(
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || "Failed to delete project"
      );
    }
  }
);

export const addMemberThunk = createAsyncThunk(
  "projects/addMemberThunk",
  async (
    {
      projectId,
      email,
      role,
    }: { projectId: string; email: string; role?: "admin" | "member" },
    { rejectWithValue }
  ) => {
    try {
      return await projectApi.addMember(projectId, email, role);
    } catch (err: unknown) {
      return rejectWithValue(
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message || "Failed to add member"
      );
    }
  }
);

const projectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    setActiveProject: (state, action: PayloadAction<Project | null>) => {
      state.activeProject = action.payload;
    },
    clearProjectError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchProjects
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchProjects.fulfilled, (state, action: PayloadAction<Project[]>) => {
        state.projects = action.payload;
        state.isLoading = false;
        // Set active project if not set or not matching
        if (!state.activeProject && action.payload.length > 0) {
          state.activeProject = action.payload[0];
        } else if (state.activeProject) {
          const updated = action.payload.find((p) => p.id === state.activeProject?.id);
          if (updated) state.activeProject = updated;
        }
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || "Failed to load projects";
      });

    // createNewProject
    builder.addCase(createNewProject.fulfilled, (state, action: PayloadAction<Project>) => {
      state.projects.unshift(action.payload);
      state.activeProject = action.payload;
    });

    // updateExistingProject
    builder.addCase(updateExistingProject.fulfilled, (state, action: PayloadAction<Project>) => {
      const index = state.projects.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.projects[index] = action.payload;
      }
      if (state.activeProject?.id === action.payload.id) {
        state.activeProject = action.payload;
      }
    });

    // deleteProjectThunk
    builder.addCase(deleteProjectThunk.fulfilled, (state, action: PayloadAction<string>) => {
      state.projects = state.projects.filter((p) => p.id !== action.payload);
      if (state.activeProject?.id === action.payload) {
        state.activeProject = state.projects[0] || null;
      }
    });

    // addMemberThunk
    builder.addCase(addMemberThunk.fulfilled, (state, action: PayloadAction<Project>) => {
      const index = state.projects.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.projects[index] = action.payload;
      }
      if (state.activeProject?.id === action.payload.id) {
        state.activeProject = action.payload;
      }
    });
  },
});

export const { setActiveProject, clearProjectError } = projectSlice.actions;
export default projectSlice.reducer;
