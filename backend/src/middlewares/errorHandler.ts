import type { ErrorRequestHandler } from "express";
import { ApiError } from "../utils/ApiError.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // 1. ApiError
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
    return;
  }

  // 2. Mongoose Duplicate Key (E11000)
  if (err && typeof err === "object" && "code" in err && err.code === 11000) {
    const key = Object.keys((err as { keyValue?: Record<string, unknown> }).keyValue || {})[0] || "field";
    res.status(409).json({
      success: false,
      error: {
        code: "DUPLICATE_KEY",
        message: `${key} already exists`,
        details: (err as { keyValue?: unknown }).keyValue,
      },
    });
    return;
  }

  // 3. Mongoose CastError (invalid ObjectId)
  if (err && typeof err === "object" && "name" in err && err.name === "CastError") {
    res.status(400).json({
      success: false,
      error: {
        code: "INVALID_ID",
        message: "Invalid resource identifier format",
        details: null,
      },
    });
    return;
  }

  // 4. Mongoose ValidationError
  if (err && typeof err === "object" && "name" in err && err.name === "ValidationError") {
    const details = Object.values((err as { errors?: Record<string, { message: string }> }).errors || {}).map(
      (e) => e.message
    );
    res.status(400).json({
      success: false,
      error: {
        code: "DATABASE_VALIDATION_ERROR",
        message: "Database validation failed",
        details,
      },
    });
    return;
  }

  // 5. Default 500
  const statusCode = typeof err?.status === "number" ? err.status : 500;
  if (statusCode >= 500) {
    console.error("Unhandled Server Error:", err);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code: statusCode === 404 ? "NOT_FOUND" : "INTERNAL_SERVER_ERROR",
      message: statusCode === 500 ? "Internal server error" : (err?.message || "Request failed"),
      details: null,
    },
  });
};
