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

type UpdateJobInput = {
  id: string;
  key?: string;
  name?: string;
  status?: AutomationJobStatus;
  trigger?: AutomationJobTrigger;
  integration?: string | null;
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

export async function getAutomationJobById(id: string): Promise<AutomationJobRecord> {
  if (mongoose.connection.readyState !== 1) {
    const fallbackJob = fallbackJobs.find((job) => job.id === id || job.key === id);
    if (!fallbackJob) {
      throw new HttpError(404, "job_not_found", `Automation job '${id}' was not found.`);
    }

    return fallbackJob;
  }

  const job = await AutomationJobModel.findOne(buildJobLookupFilter(id));
  if (!job) {
    throw new HttpError(404, "job_not_found", `Automation job '${id}' was not found.`);
  }

  return toAutomationJobRecord(job);
}

export async function updateAutomationJob(input: UpdateJobInput): Promise<AutomationJobRecord> {
  if (mongoose.connection.readyState !== 1) {
    throw new HttpError(
      503,
      "database_unavailable",
      "MongoDB is not connected. Job updates are disabled until connectivity is restored."
    );
  }

  const job = await AutomationJobModel.findOne(buildJobLookupFilter(input.id));
  if (!job) {
    throw new HttpError(404, "job_not_found", `Automation job '${input.id}' was not found.`);
  }

  if (input.key && input.key !== job.key) {
    const existing = await AutomationJobModel.findOne({
      key: input.key,
      _id: { $ne: job._id }
    }).lean();
    if (existing) {
      throw new HttpError(409, "job_key_conflict", `Automation job key '${input.key}' already exists.`);
    }
  }

  if (input.key !== undefined) {
    job.key = input.key;
  }
  if (input.name !== undefined) {
    job.name = input.name;
  }
  if (input.status !== undefined) {
    job.status = input.status;
  }
  if (input.trigger !== undefined) {
    job.trigger = input.trigger;
  }
  if (input.integration !== undefined) {
    job.integration = input.integration ?? undefined;
  }

  await job.save();
  return toAutomationJobRecord(job);
}

export async function deleteAutomationJob(id: string): Promise<{ id: string }> {
  if (mongoose.connection.readyState !== 1) {
    throw new HttpError(
      503,
      "database_unavailable",
      "MongoDB is not connected. Job deletion is disabled until connectivity is restored."
    );
  }

  const deleted = await AutomationJobModel.findOneAndDelete(buildJobLookupFilter(id));
  if (!deleted) {
    throw new HttpError(404, "job_not_found", `Automation job '${id}' was not found.`);
  }

  return { id: deleted._id.toString() };
}

function filterFallbackJobs(input: ListJobsInput): AutomationJobRecord[] {
  const filtered = input.status
    ? fallbackJobs.filter((job) => job.status === input.status)
    : fallbackJobs;
  return filtered.slice(0, input.limit);
}

function buildJobLookupFilter(id: string): { _id?: mongoose.Types.ObjectId; key?: string } {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return { _id: new mongoose.Types.ObjectId(id) };
  }

  return { key: id };
}

function toAutomationJobRecord(job: {
  _id: { toString(): string };
  key: string;
  name: string;
  status: AutomationJobStatus;
  trigger: AutomationJobTrigger;
  integration?: string;
  createdAt: Date;
  updatedAt: Date;
}): AutomationJobRecord {
  return {
    id: job._id.toString(),
    key: job.key,
    name: job.name,
    status: job.status,
    trigger: job.trigger,
    integration: job.integration ?? null,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString()
  };
}
