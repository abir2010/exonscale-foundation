import mongoose, { type HydratedDocument } from "mongoose";
import { HttpError } from "../lib/http-error";
import { OutreachMessageModel, type OutreachMessageDocument } from "../models/outreach-message";

export type OutreachMessageStatus = "queued" | "sending" | "sent" | "failed";

export type OutreachMessageRecord = {
  id: string;
  idempotencyKey: string | null;
  provider: "resend";
  toEmail: string;
  fromEmail: string;
  subject: string;
  html: string;
  text: string | null;
  status: OutreachMessageStatus;
  scheduledAt: string;
  sentAt: string | null;
  attemptCount: number;
  maxAttempts: number;
  providerMessageId: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
};

type EnqueueOutreachMessageInput = {
  idempotencyKey?: string;
  toEmail: string;
  fromEmail: string;
  subject: string;
  html: string;
  text?: string;
  scheduledAt: string;
  maxAttempts: number;
};

type ClaimDueMessagesInput = {
  now: Date;
  limit: number;
};

type RetryPlan = {
  shouldRetry: boolean;
  retryAt: Date | null;
};

const fallbackMessages: OutreachMessageRecord[] = [];

export async function enqueueOutreachMessage(
  input: EnqueueOutreachMessageInput
): Promise<{ item: OutreachMessageRecord; deduplicated: boolean }> {
  const scheduledAtDate = new Date(input.scheduledAt);
  if (Number.isNaN(scheduledAtDate.getTime())) {
    throw new HttpError(400, "invalid_schedule", "scheduledAt must be a valid ISO timestamp.");
  }

  if (mongoose.connection.readyState !== 1) {
    return enqueueFallbackMessage(input, scheduledAtDate);
  }

  if (input.idempotencyKey) {
    const existing = await OutreachMessageModel.findOne({ idempotencyKey: input.idempotencyKey });
    if (existing) {
      return {
        item: toRecord(existing),
        deduplicated: true
      };
    }
  }

  const created = await OutreachMessageModel.create({
    idempotencyKey: input.idempotencyKey,
    provider: "resend",
    toEmail: input.toEmail,
    fromEmail: input.fromEmail,
    subject: input.subject,
    html: input.html,
    text: input.text,
    status: "queued",
    scheduledAt: scheduledAtDate,
    maxAttempts: input.maxAttempts
  });

  return {
    item: toRecord(created),
    deduplicated: false
  };
}

export async function claimDueOutreachMessages(input: ClaimDueMessagesInput): Promise<OutreachMessageRecord[]> {
  if (mongoose.connection.readyState !== 1) {
    return claimDueFallbackMessages(input);
  }

  const dueIds = await OutreachMessageModel.find({
    status: "queued",
    scheduledAt: { $lte: input.now }
  })
    .sort({ scheduledAt: 1, createdAt: 1 })
    .limit(input.limit)
    .select({ _id: 1 })
    .lean();

  const claimed: OutreachMessageRecord[] = [];
  for (const candidate of dueIds) {
    const row = await OutreachMessageModel.findOneAndUpdate(
      { _id: candidate._id, status: "queued" },
      {
        $set: {
          status: "sending",
          lockedAt: input.now
        }
      },
      { new: true }
    );

    if (row) {
      claimed.push(toRecord(row));
    }
  }

  return claimed;
}

export async function markOutreachMessageSent(
  id: string,
  providerMessageId: string,
  sentAt: Date
): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    const target = fallbackMessages.find((item) => item.id === id);
    if (!target) {
      return;
    }

    target.status = "sent";
    target.providerMessageId = providerMessageId;
    target.sentAt = sentAt.toISOString();
    target.lastError = null;
    target.updatedAt = new Date().toISOString();
    return;
  }

  await OutreachMessageModel.updateOne(
    { _id: id },
    {
      $set: {
        status: "sent",
        sentAt,
        providerMessageId,
        lockedAt: null,
        lastError: null
      }
    }
  );
}

export async function markOutreachMessageFailed(
  id: string,
  errorMessage: string,
  retryPlan: RetryPlan
): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    const target = fallbackMessages.find((item) => item.id === id);
    if (!target) {
      return;
    }

    target.attemptCount += 1;
    target.lastError = errorMessage;
    target.updatedAt = new Date().toISOString();

    if (retryPlan.shouldRetry && retryPlan.retryAt) {
      target.status = "queued";
      target.scheduledAt = retryPlan.retryAt.toISOString();
      target.sentAt = null;
      return;
    }

    target.status = "failed";
    return;
  }

  const update: Record<string, unknown> = {
    attemptCount: 1,
    lastError: errorMessage,
    lockedAt: null
  };

  if (retryPlan.shouldRetry && retryPlan.retryAt) {
    update.status = "queued";
    update.scheduledAt = retryPlan.retryAt;
    update.sentAt = null;
  } else {
    update.status = "failed";
  }

  await OutreachMessageModel.updateOne(
    { _id: id },
    {
      $inc: {
        attemptCount: 1
      },
      $set: update
    }
  );
}

export function computeRetryPlan(item: OutreachMessageRecord, now: Date): RetryPlan {
  const nextAttemptCount = item.attemptCount + 1;
  if (nextAttemptCount >= item.maxAttempts) {
    return { shouldRetry: false, retryAt: null };
  }

  const delaySeconds = Math.min(60 * Math.pow(2, nextAttemptCount - 1), 15 * 60);
  return {
    shouldRetry: true,
    retryAt: new Date(now.getTime() + delaySeconds * 1000)
  };
}

export function __resetOutreachFallbackStateForTests(): void {
  if (process.env.NODE_ENV !== "test") {
    return;
  }

  fallbackMessages.length = 0;
}

function toRecord(message: HydratedDocument<OutreachMessageDocument>): OutreachMessageRecord {
  return {
    id: message._id.toString(),
    idempotencyKey: message.idempotencyKey ?? null,
    provider: "resend",
    toEmail: message.toEmail,
    fromEmail: message.fromEmail,
    subject: message.subject,
    html: message.html,
    text: message.text ?? null,
    status: message.status,
    scheduledAt: message.scheduledAt.toISOString(),
    sentAt: message.sentAt ? message.sentAt.toISOString() : null,
    attemptCount: message.attemptCount,
    maxAttempts: message.maxAttempts,
    providerMessageId: message.providerMessageId ?? null,
    lastError: message.lastError ?? null,
    createdAt: message.createdAt.toISOString(),
    updatedAt: message.updatedAt.toISOString()
  };
}

function enqueueFallbackMessage(
  input: EnqueueOutreachMessageInput,
  scheduledAtDate: Date
): { item: OutreachMessageRecord; deduplicated: boolean } {
  if (input.idempotencyKey) {
    const existing = fallbackMessages.find((item) => item.idempotencyKey === input.idempotencyKey);
    if (existing) {
      return {
        item: existing,
        deduplicated: true
      };
    }
  }

  const nowIso = new Date().toISOString();
  const item: OutreachMessageRecord = {
    id: `fallback-${fallbackMessages.length + 1}`,
    idempotencyKey: input.idempotencyKey ?? null,
    provider: "resend",
    toEmail: input.toEmail,
    fromEmail: input.fromEmail,
    subject: input.subject,
    html: input.html,
    text: input.text ?? null,
    status: "queued",
    scheduledAt: scheduledAtDate.toISOString(),
    sentAt: null,
    attemptCount: 0,
    maxAttempts: input.maxAttempts,
    providerMessageId: null,
    lastError: null,
    createdAt: nowIso,
    updatedAt: nowIso
  };

  fallbackMessages.unshift(item);
  return {
    item,
    deduplicated: false
  };
}

function claimDueFallbackMessages(input: ClaimDueMessagesInput): OutreachMessageRecord[] {
  const due = fallbackMessages
    .filter((item) => item.status === "queued" && new Date(item.scheduledAt).getTime() <= input.now.getTime())
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
    .slice(0, input.limit);

  for (const item of due) {
    item.status = "sending";
    item.updatedAt = input.now.toISOString();
  }

  return due;
}
