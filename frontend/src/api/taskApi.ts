import apiClient from "./axiosClient";
import type { ApiResponse, Task, TaskFilters, TaskStatus, TaskTag, TaskAttachment } from "../types";

export interface CreateTaskParams {
  projectId: string;
  title: string;
  description?: string;
  status?: TaskStatus;
  tag?: TaskTag;
  progress?: number;
  dueDate?: string | null;
  assignees?: string[];
  attachments?: TaskAttachment[];
  order?: number;
}

export interface UpdateTaskParams {
  title?: string;
  description?: string;
  status?: TaskStatus;
  tag?: TaskTag;
  progress?: number;
  dueDate?: string | null;
  assignees?: string[];
  attachments?: TaskAttachment[];
  order?: number;
}

export interface MoveTaskParams {
  status: TaskStatus;
  order?: number;
  prevOrder?: number | null;
  nextOrder?: number | null;
}

export const taskApi = {
  getTasks: async (filters: TaskFilters): Promise<Task[]> => {
    const params: Record<string, unknown> = {
      projectId: filters.projectId,
    };
    if (filters.status) params.status = filters.status;
    if (filters.tag) params.tag = filters.tag;
    if (filters.search) params.search = filters.search;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    const response = await apiClient.get<ApiResponse<Task[]>>("/tasks", { params });
    return response.data.data;
  },

  createTask: async (params: CreateTaskParams): Promise<Task> => {
    const response = await apiClient.post<ApiResponse<Task>>("/tasks", params);
    return response.data.data;
  },

  updateTask: async (taskId: string, params: UpdateTaskParams): Promise<Task> => {
    const response = await apiClient.patch<ApiResponse<Task>>(`/tasks/${taskId}`, params);
    return response.data.data;
  },

  moveTask: async (taskId: string, params: MoveTaskParams): Promise<Task> => {
    const response = await apiClient.patch<ApiResponse<Task>>(`/tasks/${taskId}/move`, params);
    return response.data.data;
  },

  deleteTask: async (taskId: string): Promise<void> => {
    await apiClient.delete(`/tasks/${taskId}`);
  },

  restoreTask: async (taskId: string): Promise<Task> => {
    const response = await apiClient.post<ApiResponse<Task>>(`/tasks/${taskId}/restore`);
    return response.data.data;
  },

  exportCsv: async (projectId: string, filters?: Partial<TaskFilters>): Promise<void> => {
    const params: Record<string, unknown> = { projectId, ...filters };
    const response = await apiClient.get(`/projects/${projectId}/tasks/export-csv`, {
      params,
      responseType: "blob",
    });

    const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `tasks-export-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
