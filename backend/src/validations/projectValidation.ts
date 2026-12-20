import Joi from "joi";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const createProjectSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(120).required(),
    description: Joi.string().trim().max(1000).allow("").optional(),
  }),
};

export const updateProjectSchema = {
  params: Joi.object({
    projectId: Joi.string().pattern(objectIdPattern).required(),
  }),
  body: Joi.object({
    name: Joi.string().trim().min(2).max(120).optional(),
    description: Joi.string().trim().max(1000).allow("").optional(),
  }),
};

export const projectIdParamSchema = {
  params: Joi.object({
    projectId: Joi.string().pattern(objectIdPattern).required(),
  }),
};

export const addMemberSchema = {
  params: Joi.object({
    projectId: Joi.string().pattern(objectIdPattern).required(),
  }),
  body: Joi.object({
    email: Joi.string().trim().email().required(),
    role: Joi.string().valid("admin", "member").default("member"),
  }),
};

export const removeMemberSchema = {
  params: Joi.object({
    projectId: Joi.string().pattern(objectIdPattern).required(),
    memberId: Joi.string().pattern(objectIdPattern).required(),
  }),
};
