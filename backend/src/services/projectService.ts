import { Types } from "mongoose";
import { Project, type IProject } from "../models/Project.js";
import { User } from "../models/User.js";
import { Task } from "../models/Task.js";
import { ApiError } from "../utils/ApiError.js";

export interface CreateProjectDTO {
  name: string;
  description?: string;
}

export interface UpdateProjectDTO {
  name?: string;
  description?: string;
}

export class ProjectService {
  async getUserProjects(userId: string): Promise<IProject[]> {
    const userObjectId = new Types.ObjectId(userId);
    return Project.find({
      $or: [
        { ownerId: userObjectId },
        { "members.userId": userObjectId },
      ],
    })
      .populate("ownerId", "name email avatarUrl")
      .populate("members.userId", "name email avatarUrl")
      .sort({ updatedAt: -1 });
  }

  async getProjectById(projectId: string): Promise<IProject> {
    const project = await Project.findById(projectId)
      .populate("ownerId", "name email avatarUrl")
      .populate("members.userId", "name email avatarUrl");

    if (!project) {
      throw ApiError.notFound("Project not found");
    }
    return project;
  }

  async createProject(userId: string, data: CreateProjectDTO): Promise<IProject> {
    const userObjectId = new Types.ObjectId(userId);
    const project = await Project.create({
      name: data.name.trim(),
      description: data.description?.trim() || "",
      ownerId: userObjectId,
      members: [
        {
          userId: userObjectId,
          role: "owner",
          joinedAt: new Date(),
        },
      ],
    });

    return project.populate([
      { path: "ownerId", select: "name email avatarUrl" },
      { path: "members.userId", select: "name email avatarUrl" },
    ]);
  }

  async updateProject(projectId: string, data: UpdateProjectDTO): Promise<IProject> {
    const project = await Project.findByIdAndUpdate(
      projectId,
      { $set: data },
      { new: true, runValidators: true }
    )
      .populate("ownerId", "name email avatarUrl")
      .populate("members.userId", "name email avatarUrl");

    if (!project) {
      throw ApiError.notFound("Project not found");
    }
    return project;
  }

  async deleteProject(projectId: string): Promise<void> {
    const project = await Project.findByIdAndDelete(projectId);
    if (!project) {
      throw ApiError.notFound("Project not found");
    }
    // Clean up associated tasks
    await Task.deleteMany({ projectId: new Types.ObjectId(projectId) });
  }

  async addMember(
    projectId: string,
    email: string,
    role: "admin" | "member" = "member"
  ): Promise<IProject> {
    const userToAdd = await User.findOne({ email: email.toLowerCase().trim() });
    if (!userToAdd) {
      throw ApiError.notFound("User with this email not found");
    }

    const project = await Project.findById(projectId);
    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    const alreadyMember = project.members.some(
      (m) => m.userId.toString() === userToAdd.id
    );
    if (alreadyMember) {
      throw ApiError.conflict("User is already a member of this project");
    }

    project.members.push({
      userId: userToAdd._id,
      role,
      joinedAt: new Date(),
    });

    await project.save();

    return project.populate([
      { path: "ownerId", select: "name email avatarUrl" },
      { path: "members.userId", select: "name email avatarUrl" },
    ]);
  }

  async removeMember(projectId: string, memberUserId: string): Promise<IProject> {
    const project = await Project.findById(projectId);
    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    if (project.ownerId.toString() === memberUserId) {
      throw ApiError.badRequest("Cannot remove project owner");
    }

    project.members = project.members.filter(
      (m) => m.userId.toString() !== memberUserId
    );

    await project.save();

    return project.populate([
      { path: "ownerId", select: "name email avatarUrl" },
      { path: "members.userId", select: "name email avatarUrl" },
    ]);
  }
}

export const projectService = new ProjectService();
