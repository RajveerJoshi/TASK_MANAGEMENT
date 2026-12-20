import type { IProject } from "../models/Project.js";

export interface AuthenticatedUser {
  id: string;
  role: string;
  email?: string;
  name?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      project?: IProject;
      projectMemberRole?: "owner" | "admin" | "member";
    }
  }
}
