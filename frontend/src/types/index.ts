export type TaskStatus = "todo" | "in_progress" | "in_review" | "done" | "on_hold";
export type TaskTag = "Design" | "QA" | "Development" | "Marketing" | "Product" | "Other";
export type ProjectMemberRole = "owner" | "admin" | "member";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
}

export interface ProjectMember {
  userId: User;
  role: ProjectMemberRole;
  joinedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  ownerId: User;
  members: ProjectMember[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskAttachment {
  url: string;
  name: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  tag: TaskTag;
  order: number;
  progress: number;
  dueDate: string | null;
  assignees: User[];
  attachments: TaskAttachment[];
  createdBy: User;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: Record<string, unknown>;
  error?: {
    code: string;
    message: string;
    details: unknown;
  };
}

export interface TaskFilters {
  projectId?: string;
  status?: TaskStatus;
  tag?: TaskTag;
  search?: string;
  startDate?: string | null;
  endDate?: string | null;
}
