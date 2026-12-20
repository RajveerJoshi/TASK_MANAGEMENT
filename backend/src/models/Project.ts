import mongoose, { Schema, type Document, type Model, Types } from "mongoose";

export interface IProjectMember {
  userId: Types.ObjectId;
  role: "owner" | "admin" | "member";
  joinedAt: Date;
}

export interface IProject extends Document {
  name: string;
  description?: string;
  ownerId: Types.ObjectId;
  members: IProjectMember[];
  createdAt: Date;
  updatedAt: Date;
}

const projectMemberSchema = new Schema<IProjectMember>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["owner", "admin", "member"],
      default: "member",
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const projectSchema = new Schema<IProject>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    members: {
      type: [projectMemberSchema],
      default: [],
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


projectSchema.index({ "members.userId": 1 });

export const Project: Model<IProject> = mongoose.model<IProject>("Project", projectSchema);
