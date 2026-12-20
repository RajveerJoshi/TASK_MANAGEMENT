import apiClient from "./axiosClient";
import type { ApiResponse, User } from "../types";

export interface LoginParams {
  email: string;
  password: string;
}

export interface RegisterParams {
  name: string;
  email: string;
  password: string;
  avatarUrl?: string;
}

export interface AuthResponseData {
  user: User;
  accessToken: string;
}

export const authApi = {
  login: async (params: LoginParams): Promise<AuthResponseData> => {
    const response = await apiClient.post<ApiResponse<AuthResponseData>>("/auth/login", params);
    return response.data.data;
  },

  register: async (params: RegisterParams): Promise<AuthResponseData> => {
    const response = await apiClient.post<ApiResponse<AuthResponseData>>("/auth/register", params);
    return response.data.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post("/auth/logout");
  },

  getMe: async (): Promise<{ user: User }> => {
    const response = await apiClient.get<ApiResponse<{ user: User }>>("/auth/me");
    return response.data.data;
  },

  refresh: async (): Promise<AuthResponseData> => {
    const response = await apiClient.post<ApiResponse<AuthResponseData>>("/auth/refresh");
    return response.data.data;
  },
};
