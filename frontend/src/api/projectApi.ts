import apiClient from "./axiosClient";
import type { ApiResponse, Project } from "../types";

export interface CreateProjectParams {
  name: string;
  description?: string;
}

export interface UpdateProjectParams {
  name?: string;
  description?: string;
}

export const projectApi = {
  getProjects: async (): Promise<Project[]> => {
    const response = await apiClient.get<ApiResponse<Project[]>>("/projects");
    return response.data.data;
  },

  getProject: async (projectId: string): Promise<Project> => {
    const response = await apiClient.get<ApiResponse<Project>>(`/projects/${projectId}`);
    return response.data.data;
  },

  createProject: async (params: CreateProjectParams): Promise<Project> => {
    const response = await apiClient.post<ApiResponse<Project>>("/projects", params);
    return response.data.data;
  },

  updateProject: async (projectId: string, params: UpdateProjectParams): Promise<Project> => {
    const response = await apiClient.patch<ApiResponse<Project>>(`/projects/${projectId}`, params);
    return response.data.data;
  },

  deleteProject: async (projectId: string): Promise<void> => {
    await apiClient.delete(`/projects/${projectId}`);
  },

  addMember: async (
    projectId: string,
    email: string,
    role: "admin" | "member" = "member"
  ): Promise<Project> => {
    const response = await apiClient.post<ApiResponse<Project>>(
      `/projects/${projectId}/members`,
      { email, role }
    );
    return response.data.data;
  },

  removeMember: async (projectId: string, memberId: string): Promise<Project> => {
    const response = await apiClient.delete<ApiResponse<Project>>(
      `/projects/${projectId}/members/${memberId}`
    );
    return response.data.data;
  },
};
