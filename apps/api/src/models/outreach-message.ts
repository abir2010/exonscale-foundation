import { InferSchemaType, model, models, Schema } from "mongoose";

const outreachMessageSchema = new Schema(
  {
    idempotencyKey: {
      type: String,
      trim: true,
      unique: true,
      sparse: true
    },
    provider: {
      type: String,
      enum: ["resend"],
      required: true,
      default: "resend"
    },
    toEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    subject: {
      type: String,
      required: true,
      trim: true
    },
    html: {
      type: String,
      required: true
    },
    text: {
      type: String
    },
    fromEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    status: {
      type: String,
      enum: ["queued", "sending", "sent", "failed"],
      default: "queued",
      required: true
    },
    scheduledAt: {
      type: Date,
      required: true
    },
    sentAt: {
      type: Date
    },
    attemptCount: {
      type: Number,
      default: 0,
      required: true
    },
    maxAttempts: {
      type: Number,
      default: 3,
      required: true
    },
    providerMessageId: {
      type: String,
      trim: true
    },
    lastError: {
      type: String
    },
    lockedAt: {
      type: Date
    }
  },
  {
    collection: "outreach_messages",
    timestamps: true,
    versionKey: false
  }
);

outreachMessageSchema.index({ status: 1, scheduledAt: 1 });
outreachMessageSchema.index({ provider: 1, status: 1, scheduledAt: 1 });

export type OutreachMessageDocument = InferSchemaType<typeof outreachMessageSchema> & {
  _id: { toString(): string };
};

export const OutreachMessageModel =
  models.OutreachMessage ?? model("OutreachMessage", outreachMessageSchema);
