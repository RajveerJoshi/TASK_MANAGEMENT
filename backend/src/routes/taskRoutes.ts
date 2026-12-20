import { Router, type Request, type Response, type NextFunction } from "express";
import {
  getTasks,
  getTask,
  createTask,
  updateTask,
  moveTask,
  deleteTask,
  restoreTask,
} from "../controllers/taskController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { projectGuard } from "../middlewares/projectGuard.js";
import { validate } from "../middlewares/validate.js";
import {
  createTaskSchema,
  updateTaskSchema,
  moveTaskSchema,
  taskIdParamSchema,
  getTasksQuerySchema,
} from "../validations/taskValidation.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Task } from "../models/Task.js";
import { Project } from "../models/Project.js";
import { ApiError } from "../utils/ApiError.js";

const router = Router();

router.use(authMiddleware);

const taskProjectGuard = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const { taskId } = req.params;
    const task = await Task.findById(taskId);
    if (!task) {
      throw ApiError.notFound("Task not found");
    }

    const project = await Project.findById(task.projectId);
    if (!project) {
      throw ApiError.notFound("Associated project not found");
    }

    const userId = req.user!.id;
    const isOwner = project.ownerId.toString() === userId;
    const isMember = project.members.some((m) => m.userId.toString() === userId);

    if (!isOwner && !isMember) {
      throw ApiError.forbidden("Access denied: You are not a member of this project");
    }

    next();
  } catch (error) {
    next(error);
  }
};

router.get("/", validate(getTasksQuerySchema), projectGuard(), asyncHandler(getTasks));
router.post("/", validate(createTaskSchema), projectGuard(), asyncHandler(createTask));
router.get("/:taskId", validate(taskIdParamSchema), taskProjectGuard, asyncHandler(getTask));
router.patch("/:taskId", validate(updateTaskSchema), taskProjectGuard, asyncHandler(updateTask));
router.patch("/:taskId/move", validate(moveTaskSchema), taskProjectGuard, asyncHandler(moveTask));
router.delete("/:taskId", validate(taskIdParamSchema), taskProjectGuard, asyncHandler(deleteTask));
router.post("/:taskId/restore", validate(taskIdParamSchema), taskProjectGuard, asyncHandler(restoreTask));

export default router;
