export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details: unknown = null
  ) {
    super(message);
    this.name = "ApiError";
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static badRequest(message: string, details: unknown = null, code = "BAD_REQUEST") {
    return new ApiError(400, code, message, details);
  }

  static unauthorized(message = "Unauthorized", details: unknown = null, code = "UNAUTHORIZED") {
    return new ApiError(401, code, message, details);
  }

  static forbidden(message = "Forbidden", details: unknown = null, code = "FORBIDDEN") {
    return new ApiError(403, code, message, details);
  }

  static notFound(message = "Resource not found", details: unknown = null, code = "NOT_FOUND") {
    return new ApiError(404, code, message, details);
  }

  static conflict(message: string, details: unknown = null, code = "CONFLICT") {
    return new ApiError(409, code, message, details);
  }

  static internal(message = "Internal server error", details: unknown = null, code = "INTERNAL_ERROR") {
    return new ApiError(500, code, message, details);
  }
}
