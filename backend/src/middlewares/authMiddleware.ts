import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken, ACCESS_TOKEN_COOKIE } from "../utils/jwt.js";
import { ApiError } from "../utils/ApiError.js";

export const authMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  try {
    let token = req.cookies?.[ACCESS_TOKEN_COOKIE];

    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      throw ApiError.unauthorized("Authentication required", null, "UNAUTHORIZED");
    }

    const decoded = verifyAccessToken(token);

    req.user = {
      id: decoded.sub,
      role: decoded.role || "user",
    };

    next();
  } catch (error) {
    next(
      error instanceof ApiError
        ? error
        : ApiError.unauthorized("Invalid or expired session", null, "INVALID_TOKEN")
    );
  }
};
