import type { Response } from "express";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { ApiError } from "./ApiError.js";

const getSecret = (key: "JWT_ACCESS_SECRET" | "JWT_REFRESH_SECRET"): string => {
  const secret = process.env[key];
  if (!secret) {
    throw new Error(`${key} is missing in environment variables`);
  }
  return secret;
};

export interface AccessTokenPayload extends JwtPayload {
  sub: string;
  role: string;
}

export interface RefreshTokenPayload extends JwtPayload {
  sub: string;
  sid: string;
}

export const signAccessToken = (userId: string, role: string): string => {
  const expiresIn = (process.env.JWT_ACCESS_EXPIRES || "15m") as SignOptions["expiresIn"];
  return jwt.sign({ role }, getSecret("JWT_ACCESS_SECRET"), {
    subject: userId,
    expiresIn,
  });
};

export const signRefreshToken = (userId: string, sessionId: string): string => {
  const days = Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 7);
  return jwt.sign({ sid: sessionId }, getSecret("JWT_REFRESH_SECRET"), {
    subject: userId,
    expiresIn: `${days}d`,
  });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  try {
    const decoded = jwt.verify(token, getSecret("JWT_ACCESS_SECRET"));
    if (typeof decoded === "string" || !decoded.sub) {
      throw ApiError.unauthorized("Invalid access token", null, "INVALID_ACCESS_TOKEN");
    }
    return decoded as AccessTokenPayload;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw ApiError.unauthorized("Invalid or expired access token", null, "INVALID_ACCESS_TOKEN");
  }
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  try {
    const decoded = jwt.verify(token, getSecret("JWT_REFRESH_SECRET"));
    if (typeof decoded === "string" || !decoded.sub || !decoded.sid) {
      throw ApiError.unauthorized("Invalid refresh token", null, "INVALID_REFRESH_TOKEN");
    }
    return decoded as RefreshTokenPayload;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw ApiError.unauthorized("Invalid or expired refresh token", null, "INVALID_REFRESH_TOKEN");
  }
};

export const ACCESS_TOKEN_COOKIE = "accessToken";
export const REFRESH_TOKEN_COOKIE = "refreshToken";

export const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string
): void => {
  const isProd = process.env.NODE_ENV === "production";

  res.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

export const clearAuthCookies = (res: Response): void => {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie(ACCESS_TOKEN_COOKIE, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  });
  res.clearCookie(REFRESH_TOKEN_COOKIE, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  });
};
