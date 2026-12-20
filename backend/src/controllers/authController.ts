import type { Request, Response } from "express";
import { authService } from "../services/authService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import { setAuthCookies, clearAuthCookies, REFRESH_TOKEN_COOKIE } from "../utils/jwt.js";
import { ApiError } from "../utils/ApiError.js";

export const register = async (req: Request, res: Response): Promise<void> => {
  const result = await authService.register(req.body);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  sendSuccess(res, { user: result.user, accessToken: result.accessToken }, 201);
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const result = await authService.login(req.body);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  sendSuccess(res, { user: result.user, accessToken: result.accessToken }, 200);
};

export const refresh = async (req: Request, res: Response): Promise<void> => {
  const token = req.cookies?.[REFRESH_TOKEN_COOKIE] || req.body?.refreshToken;
  if (!token) {
    throw ApiError.unauthorized("Refresh token is required", null, "REFRESH_TOKEN_REQUIRED");
  }

  const result = await authService.refreshTokens(token);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  sendSuccess(res, { user: result.user, accessToken: result.accessToken }, 200);
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  const token = req.cookies?.[REFRESH_TOKEN_COOKIE] || req.body?.refreshToken;
  await authService.logout(token);
  clearAuthCookies(res);
  sendSuccess(res, { message: "Logged out successfully" }, 200);
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
  const user = await authService.getCurrentUser(req.user!.id);
  sendSuccess(res, { user }, 200);
};
