import type { Request, Response } from "express";
import { projectService } from "../services/projectService.js";
import { sendSuccess } from "../utils/ApiResponse.js";

const getParam = (param: string | string[] | undefined): string =>
  Array.isArray(param) ? param[0] : (param || "");

export const getProjects = async (req: Request, res: Response): Promise<void> => {
  const projects = await projectService.getUserProjects(req.user!.id);
  sendSuccess(res, projects);
};

export const getProject = async (req: Request, res: Response): Promise<void> => {
  const projectId = getParam(req.params.projectId);
  const project = await projectService.getProjectById(projectId);
  sendSuccess(res, project);
};

export const createProject = async (req: Request, res: Response): Promise<void> => {
  const project = await projectService.createProject(req.user!.id, req.body);
  sendSuccess(res, project, 201);
};

export const updateProject = async (req: Request, res: Response): Promise<void> => {
  const projectId = getParam(req.params.projectId);
  const project = await projectService.updateProject(projectId, req.body);
  sendSuccess(res, project);
};

export const deleteProject = async (req: Request, res: Response): Promise<void> => {
  const projectId = getParam(req.params.projectId);
  await projectService.deleteProject(projectId);
  sendSuccess(res, { message: "Project deleted successfully" });
};

export const addMember = async (req: Request, res: Response): Promise<void> => {
  const projectId = getParam(req.params.projectId);
  const project = await projectService.addMember(
    projectId,
    req.body.email,
    req.body.role
  );
  sendSuccess(res, project);
};

export const removeMember = async (req: Request, res: Response): Promise<void> => {
  const projectId = getParam(req.params.projectId);
  const memberId = getParam(req.params.memberId);
  const project = await projectService.removeMember(
    projectId,
    memberId
  );
  sendSuccess(res, project);
};
