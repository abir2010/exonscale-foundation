import { InferSchemaType, model, models, Schema } from "mongoose";

const automationJobSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ["draft", "active", "paused"],
      default: "draft",
      required: true
    },
    trigger: {
      type: String,
      enum: ["manual", "schedule", "event"],
      default: "manual",
      required: true
    },
    integration: {
      type: String,
      trim: true
    }
  },
  {
    collection: "automation_jobs",
    timestamps: true,
    versionKey: false
  }
);

automationJobSchema.index({ status: 1, createdAt: -1 });

export type AutomationJobDocument = InferSchemaType<typeof automationJobSchema> & {
  _id: { toString(): string };
};

export const AutomationJobModel =
  models.AutomationJob ?? model("AutomationJob", automationJobSchema);
