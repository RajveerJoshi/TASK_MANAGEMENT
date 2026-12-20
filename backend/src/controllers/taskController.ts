import type { Request, Response } from "express";
import { taskService } from "../services/taskService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import type { TaskStatus, TaskTag } from "../models/Task.js";

const getParam = (param: string | string[] | undefined): string =>
  Array.isArray(param) ? param[0] : (param || "");

export const getTasks = async (req: Request, res: Response): Promise<void> => {
  const projectId = (req.query.projectId as string) || getParam(req.params.projectId);
  const tasks = await taskService.getTasks({
    projectId,
    status: req.query.status as TaskStatus | undefined,
    tag: req.query.tag as TaskTag | undefined,
    search: req.query.search as string | undefined,
    startDate: req.query.startDate as string | undefined,
    endDate: req.query.endDate as string | undefined,
    includeDeleted: req.query.includeDeleted === "true",
  });
  sendSuccess(res, tasks);
};

export const getTask = async (req: Request, res: Response): Promise<void> => {
  const taskId = getParam(req.params.taskId);
  const task = await taskService.getTaskById(taskId);
  sendSuccess(res, task);
};

export const createTask = async (req: Request, res: Response): Promise<void> => {
  const projectId = req.body.projectId || getParam(req.params.projectId);
  const task = await taskService.createTask(req.user!.id, {
    ...req.body,
    projectId,
  });
  sendSuccess(res, task, 201);
};

export const updateTask = async (req: Request, res: Response): Promise<void> => {
  const taskId = getParam(req.params.taskId);
  const task = await taskService.updateTask(taskId, req.body);
  sendSuccess(res, task);
};

export const moveTask = async (req: Request, res: Response): Promise<void> => {
  const taskId = getParam(req.params.taskId);
  const { status, order, prevOrder, nextOrder } = req.body;
  const task = await taskService.moveTask(
    taskId,
    status,
    order,
    prevOrder,
    nextOrder
  );
  sendSuccess(res, task);
};

export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  const taskId = getParam(req.params.taskId);
  const task = await taskService.softDeleteTask(taskId);
  sendSuccess(res, { message: "Task deleted successfully", task });
};

export const restoreTask = async (req: Request, res: Response): Promise<void> => {
  const taskId = getParam(req.params.taskId);
  const task = await taskService.restoreTask(taskId);
  sendSuccess(res, { message: "Task restored successfully", task });
};

export const exportTasksCsv = async (req: Request, res: Response): Promise<void> => {
  const projectId = (req.query.projectId as string) || getParam(req.params.projectId);
  const csvData = await taskService.exportCsv({
    projectId,
    status: req.query.status as TaskStatus | undefined,
    tag: req.query.tag as TaskTag | undefined,
    search: req.query.search as string | undefined,
    startDate: req.query.startDate as string | undefined,
    endDate: req.query.endDate as string | undefined,
  });

  res.setHeader("Content-Type", "text/csv");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="tasks-${projectId}-${Date.now()}.csv"`
  );
  res.status(200).send(csvData);
};
