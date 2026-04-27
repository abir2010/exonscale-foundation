import mongoose from "mongoose";
import { HttpError } from "../lib/http-error";
import { AutomationJobModel } from "../models/automation-job";

export type AutomationJobStatus = "draft" | "active" | "paused";
export type AutomationJobTrigger = "manual" | "schedule" | "event";

export type AutomationJobRecord = {
  id: string;
  key: string;
  name: string;
  status: AutomationJobStatus;
  trigger: AutomationJobTrigger;
  integration: string | null;
  createdAt: string;
  updatedAt: string;
};

type ListJobsInput = {
  status?: AutomationJobStatus;
  limit: number;
};

type CreateJobInput = {
  key: string;
  name: string;
  status: AutomationJobStatus;
  trigger: AutomationJobTrigger;
  integration?: string;
};

const fallbackJobs: AutomationJobRecord[] = [
  {
    id: "scaffold-email-digest",
    key: "email-digest",
    name: "Daily Email Digest",
    status: "draft",
    trigger: "schedule",
    integration: "sendgrid",
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString()
  }
];

export async function listAutomationJobs(input: ListJobsInput): Promise<AutomationJobRecord[]> {
  if (mongoose.connection.readyState !== 1) {
    return filterFallbackJobs(input);
  }

  const filter = input.status ? { status: input.status } : {};
  const jobs = await AutomationJobModel.find(filter).sort({ createdAt: -1 }).limit(input.limit);
  return jobs.map((job) => ({
    id: job.id,
    key: job.key,
    name: job.name,
    status: job.status,
    trigger: job.trigger,
    integration: job.integration ?? null,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString()
  }));
}

export async function createAutomationJob(input: CreateJobInput): Promise<AutomationJobRecord> {
  if (mongoose.connection.readyState !== 1) {
    throw new HttpError(
      503,
      "database_unavailable",
      "MongoDB is not connected. Job creation is disabled until connectivity is restored."
    );
  }

  const existing = await AutomationJobModel.findOne({ key: input.key }).lean();
  if (existing) {
    throw new HttpError(409, "job_key_conflict", `Automation job key '${input.key}' already exists.`);
  }

  const created = await AutomationJobModel.create({
    key: input.key,
    name: input.name,
    status: input.status,
    trigger: input.trigger,
    integration: input.integration
  });

  return {
    id: created._id.toString(),
    key: created.key,
    name: created.name,
    status: created.status,
    trigger: created.trigger,
    integration: created.integration ?? null,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString()
  };
}

function filterFallbackJobs(input: ListJobsInput): AutomationJobRecord[] {
  const filtered = input.status
    ? fallbackJobs.filter((job) => job.status === input.status)
    : fallbackJobs;
  return filtered.slice(0, input.limit);
}
