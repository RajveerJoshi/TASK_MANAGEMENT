import { Types } from "mongoose";
import { Task, type ITask, type TaskStatus, type TaskTag, type ITaskAttachment } from "../models/Task.js";
import { ApiError } from "../utils/ApiError.js";
import { generateInitialOrder, getOrderBetween } from "../utils/fractionalIndex.js";
import { exportTasksToCsv, type CsvTaskRecord } from "../utils/csv.js";

export interface CreateTaskDTO {
  projectId: string;
  title: string;
  description?: string;
  status?: TaskStatus;
  tag?: TaskTag;
  progress?: number;
  dueDate?: Date | string | null;
  assignees?: string[];
  attachments?: ITaskAttachment[];
  order?: number;
}

export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  status?: TaskStatus;
  tag?: TaskTag;
  progress?: number;
  dueDate?: Date | string | null;
  assignees?: string[];
  attachments?: ITaskAttachment[];
  order?: number;
}

export interface TaskFilterOptions {
  projectId: string;
  status?: TaskStatus;
  tag?: TaskTag;
  search?: string;
  startDate?: string | Date;
  endDate?: string | Date;
  includeDeleted?: boolean;
}

export class TaskService {
  async getTasks(filters: TaskFilterOptions): Promise<ITask[]> {
    const query: Record<string, unknown> = {
      projectId: new Types.ObjectId(filters.projectId),
    };

    if (filters.includeDeleted) {
      // include all
    } else {
      query.deletedAt = null;
    }

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.tag) {
      query.tag = filters.tag;
    }

    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: "i" } },
        { description: { $regex: filters.search, $options: "i" } },
      ];
    }

    if (filters.startDate || filters.endDate) {
      const dateFilter: Record<string, unknown> = {};
      if (filters.startDate) {
        dateFilter.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        dateFilter.$lte = new Date(filters.endDate);
      }
      query.dueDate = dateFilter;
    }

    return Task.find(query)
      .populate("assignees", "name email avatarUrl")
      .populate("createdBy", "name email avatarUrl")
      .sort({ order: 1, createdAt: 1 });
  }

  async getTaskById(taskId: string): Promise<ITask> {
    const task = await Task.findOne({ _id: taskId, deletedAt: null })
      .populate("assignees", "name email avatarUrl")
      .populate("createdBy", "name email avatarUrl");

    if (!task) {
      throw ApiError.notFound("Task not found");
    }
    return task;
  }

  async createTask(userId: string, data: CreateTaskDTO): Promise<ITask> {
    const projectObjectId = new Types.ObjectId(data.projectId);
    const userObjectId = new Types.ObjectId(userId);

    let order = data.order;
    if (order == null) {
      // Find the last task in this status column to place at bottom
      const lastTask = await Task.findOne({
        projectId: projectObjectId,
        status: data.status || "todo",
        deletedAt: null,
      }).sort({ order: -1 });

      order = lastTask ? lastTask.order + 1000 : generateInitialOrder(0);
    }

    const task = await Task.create({
      projectId: projectObjectId,
      title: data.title.trim(),
      description: data.description?.trim() || "",
      status: data.status || "todo",
      tag: data.tag || "Development",
      progress: data.progress != null ? Math.min(100, Math.max(0, data.progress)) : 0,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      assignees: data.assignees?.map((id) => new Types.ObjectId(id)) || [],
      attachments: data.attachments || [],
      order,
      createdBy: userObjectId,
    });

    return task.populate([
      { path: "assignees", select: "name email avatarUrl" },
      { path: "createdBy", select: "name email avatarUrl" },
    ]);
  }

  async updateTask(taskId: string, data: UpdateTaskDTO): Promise<ITask> {
    const updatePayload: Record<string, unknown> = { ...data };

    if (data.assignees) {
      updatePayload.assignees = data.assignees.map((id) => new Types.ObjectId(id));
    }
    if (data.dueDate !== undefined) {
      updatePayload.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    }

    const task = await Task.findOneAndUpdate(
      { _id: taskId, deletedAt: null },
      { $set: updatePayload },
      { new: true, runValidators: true }
    )
      .populate("assignees", "name email avatarUrl")
      .populate("createdBy", "name email avatarUrl");

    if (!task) {
      throw ApiError.notFound("Task not found");
    }
    return task;
  }

  async moveTask(
    taskId: string,
    newStatus: TaskStatus,
    targetOrder?: number,
    prevOrder?: number | null,
    nextOrder?: number | null
  ): Promise<ITask> {
    const finalOrder =
      targetOrder != null ? targetOrder : getOrderBetween(prevOrder, nextOrder);

    const task = await Task.findOneAndUpdate(
      { _id: taskId, deletedAt: null },
      { $set: { status: newStatus, order: finalOrder } },
      { new: true }
    )
      .populate("assignees", "name email avatarUrl")
      .populate("createdBy", "name email avatarUrl");

    if (!task) {
      throw ApiError.notFound("Task not found");
    }
    return task;
  }

  async softDeleteTask(taskId: string): Promise<ITask> {
    const task = await Task.findOneAndUpdate(
      { _id: taskId, deletedAt: null },
      { $set: { deletedAt: new Date() } },
      { new: true }
    );

    if (!task) {
      throw ApiError.notFound("Task not found");
    }
    return task;
  }

  async restoreTask(taskId: string): Promise<ITask> {
    const task = await Task.findOneAndUpdate(
      { _id: taskId },
      { $set: { deletedAt: null } },
      { new: true }
    )
      .populate("assignees", "name email avatarUrl")
      .populate("createdBy", "name email avatarUrl");

    if (!task) {
      throw ApiError.notFound("Task not found");
    }
    return task;
  }

  async exportCsv(filters: TaskFilterOptions): Promise<string> {
    const tasks = await this.getTasks(filters);

    const records: CsvTaskRecord[] = tasks.map((task) => {
      const populatedAssignees = (task.assignees as unknown as Array<{ name?: string }>) || [];
      const assigneeNames = populatedAssignees
        .map((a) => a.name)
        .filter(Boolean)
        .join("; ");

      return {
        id: task._id.toString(),
        title: task.title,
        description: task.description,
        status: task.status,
        tag: task.tag,
        progress: task.progress,
        dueDate: task.dueDate ? task.dueDate.toISOString().split("T")[0] : null,
        assignees: assigneeNames,
        createdAt: task.createdAt.toISOString(),
      };
    });

    return exportTasksToCsv(records);
  }
}

export const taskService = new TaskService();
