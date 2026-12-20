import { Router } from "express";
import {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} from "../controllers/projectController.js";
import { exportTasksCsv } from "../controllers/taskController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { projectGuard } from "../middlewares/projectGuard.js";
import { validate } from "../middlewares/validate.js";
import {
  createProjectSchema,
  updateProjectSchema,
  projectIdParamSchema,
  addMemberSchema,
  removeMemberSchema,
} from "../validations/projectValidation.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.use(authMiddleware);

router.get("/", asyncHandler(getProjects));
router.post("/", validate(createProjectSchema), asyncHandler(createProject));
router.get("/:projectId", validate(projectIdParamSchema), projectGuard(), asyncHandler(getProject));
router.patch("/:projectId", validate(updateProjectSchema), projectGuard(["owner", "admin"]), asyncHandler(updateProject));
router.delete("/:projectId", validate(projectIdParamSchema), projectGuard(["owner"]), asyncHandler(deleteProject));
router.post("/:projectId/members", validate(addMemberSchema), projectGuard(["owner", "admin"]), asyncHandler(addMember));
router.delete("/:projectId/members/:memberId", validate(removeMemberSchema), projectGuard(["owner", "admin"]), asyncHandler(removeMember));
router.get("/:projectId/tasks/export-csv", projectGuard(), asyncHandler(exportTasksCsv));

export default router;
