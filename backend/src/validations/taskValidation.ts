import Joi from "joi";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

const validStatuses = ["todo", "in_progress", "in_review", "done", "on_hold"];
const validTags = ["Design", "QA", "Development", "Marketing", "Product", "Other"];

export const createTaskSchema = {
  body: Joi.object({
    projectId: Joi.string().pattern(objectIdPattern).required(),
    title: Joi.string().trim().min(1).max(250).required(),
    description: Joi.string().trim().max(5000).allow("").optional(),
    status: Joi.string().valid(...validStatuses).default("todo"),
    tag: Joi.string().valid(...validTags).default("Development"),
    progress: Joi.number().min(0).max(100).default(0),
    dueDate: Joi.date().iso().allow(null).optional(),
    assignees: Joi.array().items(Joi.string().pattern(objectIdPattern)).optional(),
    attachments: Joi.array()
      .items(
        Joi.object({
          url: Joi.string().required(),
          name: Joi.string().required(),
        })
      )
      .optional(),
    order: Joi.number().optional(),
  }),
};

export const updateTaskSchema = {
  params: Joi.object({
    taskId: Joi.string().pattern(objectIdPattern).required(),
  }),
  body: Joi.object({
    title: Joi.string().trim().min(1).max(250).optional(),
    description: Joi.string().trim().max(5000).allow("").optional(),
    status: Joi.string().valid(...validStatuses).optional(),
    tag: Joi.string().valid(...validTags).optional(),
    progress: Joi.number().min(0).max(100).optional(),
    dueDate: Joi.date().iso().allow(null).optional(),
    assignees: Joi.array().items(Joi.string().pattern(objectIdPattern)).optional(),
    attachments: Joi.array()
      .items(
        Joi.object({
          url: Joi.string().required(),
          name: Joi.string().required(),
        })
      )
      .optional(),
    order: Joi.number().optional(),
  }),
};

export const moveTaskSchema = {
  params: Joi.object({
    taskId: Joi.string().pattern(objectIdPattern).required(),
  }),
  body: Joi.object({
    status: Joi.string().valid(...validStatuses).required(),
    order: Joi.number().optional(),
    prevOrder: Joi.number().allow(null).optional(),
    nextOrder: Joi.number().allow(null).optional(),
  }),
};

export const taskIdParamSchema = {
  params: Joi.object({
    taskId: Joi.string().pattern(objectIdPattern).required(),
  }),
};

export const getTasksQuerySchema = {
  query: Joi.object({
    projectId: Joi.string().pattern(objectIdPattern).required(),
    status: Joi.string().valid(...validStatuses).optional(),
    tag: Joi.string().valid(...validTags).optional(),
    search: Joi.string().trim().allow("").optional(),
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().optional(),
    includeDeleted: Joi.boolean().default(false),
  }),
};
