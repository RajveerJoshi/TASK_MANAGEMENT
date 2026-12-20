import type { Request, Response, NextFunction, RequestHandler } from "express";
import type { Schema } from "joi";
import { ApiError } from "../utils/ApiError.js";

export interface ValidationSchema {
  body?: Schema;
  query?: Schema;
  params?: Schema;
}

export const validate = (schema: ValidationSchema): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const locations: (keyof ValidationSchema)[] = ["params", "query", "body"];

    for (const loc of locations) {
      const validator = schema[loc];
      if (validator) {
        const { error, value } = validator.validate(req[loc], {
          abortEarly: false,
          stripUnknown: true,
        });

        if (error) {
          const details = error.details.map((detail) => ({
            field: detail.path.join("."),
            message: detail.message.replace(/['"]/g, ""),
          }));

          return next(
            ApiError.badRequest(
              `Validation failed in request ${loc}`,
              details,
              "VALIDATION_ERROR"
            )
          );
        }

        if (loc === "body") {
          req.body = value;
        } else if (loc === "query") {
          for (const key of Object.keys(req.query)) {
            delete (req.query as Record<string, unknown>)[key];
          }
          Object.assign(req.query, value);
        } else if (loc === "params") {
          Object.assign(req.params, value);
        }
      }
    }

    next();
  };
};
