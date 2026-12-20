import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export type TaskStatus = "todo" | "in_progress" | "in_review" | "done" | "on_hold";
export type TaskTag = "Design" | "QA" | "Development" | "Marketing" | "Product" | "Other";

export interface ITaskAttachment {
  url: string;
  name: string;
}

export interface ITask extends Document {
  projectId: Types.ObjectId;
  title: string;
  description: string;
  status: TaskStatus;
  tag: TaskTag;
  order: number;
  progress: number;
  dueDate: Date | null;
  assignees: Types.ObjectId[];
  attachments: ITaskAttachment[];
  createdBy: Types.ObjectId;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const taskAttachmentSchema = new Schema<ITaskAttachment>(
  {
    url: { type: String, required: true },
    name: { type: String, required: true },
  },
  { _id: false }
);

const taskSchema = new Schema<ITask>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["todo", "in_progress", "in_review", "done", "on_hold"],
      default: "todo",
      index: true,
    },
    tag: {
      type: String,
      enum: ["Design", "QA", "Development", "Marketing", "Product", "Other"],
      default: "Development",
    },
    order: {
      type: Number,
      required: true,
      index: true,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    assignees: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    attachments: {
      type: [taskAttachmentSchema],
      default: [],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = ret._id ? String(ret._id) : "";
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound index for efficient board queries: active tasks ordered by column order
taskSchema.index({ projectId: 1, deletedAt: 1, status: 1, order: 1 });

export const Task: Model<ITask> = mongoose.model<ITask>("Task", taskSchema);
