import type { Request, Response, NextFunction } from "express";
import { Project } from "../models/Project.js";
import { ApiError } from "../utils/ApiError.js";

type AllowedRole = "owner" | "admin" | "member";

export const projectGuard = (allowedRoles: AllowedRole[] = ["owner", "admin", "member"]) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw ApiError.unauthorized("Authentication required");
      }

      const projectId =
        req.params.projectId ||
        req.params.id ||
        (req.body && req.body.projectId) ||
        (req.query && (req.query.projectId as string));

      if (!projectId) {
        throw ApiError.badRequest("Project ID is required");
      }

      const project = await Project.findById(projectId);
      if (!project) {
        throw ApiError.notFound("Project not found");
      }

      const isOwner = project.ownerId.toString() === userId;
      const member = project.members.find((m) => m.userId.toString() === userId);

      if (!isOwner && !member) {
        throw ApiError.forbidden("Access denied: You are not a member of this project");
      }

      const userRole: AllowedRole = isOwner ? "owner" : (member?.role || "member");

      if (!allowedRoles.includes(userRole)) {
        throw ApiError.forbidden(
          `Permission denied: Requires one of [${allowedRoles.join(", ")}] roles`
        );
      }

      req.project = project;
      req.projectMemberRole = userRole;

      next();
    } catch (error) {
      next(error);
    }
  };
};
