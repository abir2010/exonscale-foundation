import { Router } from "express";
import { z } from "zod";
import { HttpError } from "../../lib/http-error";
import {
  createAutomationJob,
  listAutomationJobs,
  type AutomationJobStatus,
  type AutomationJobTrigger
} from "../../services/automation-service";

export const automationRouter = Router();

const listJobsQuerySchema = z.object({
  status: z.enum(["draft", "active", "paused"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20)
});

const createJobBodySchema = z.object({
  key: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/, "key must be kebab-case"),
  name: z.string().trim().min(2).max(120),
  status: z.enum(["draft", "active", "paused"]).default("draft"),
  trigger: z.enum(["manual", "schedule", "event"]).default("manual"),
  integration: z.string().trim().min(2).max(80).optional()
});

automationRouter.get("/jobs", async (req, res, next) => {
  try {
    const parsed = listJobsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new HttpError(400, "invalid_query", "Invalid query parameters.", parsed.error.flatten());
    }

    const items = await listAutomationJobs({
      status: parsed.data.status as AutomationJobStatus | undefined,
      limit: parsed.data.limit
    });

    res.status(200).json({
      items,
      meta: {
        message: "automation jobs fetched",
        count: items.length
      }
    });
  } catch (error) {
    next(error);
  }
});

automationRouter.post("/jobs", async (req, res, next) => {
  try {
    const parsed = createJobBodySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "invalid_body", "Invalid job payload.", parsed.error.flatten());
    }

    const created = await createAutomationJob({
      key: parsed.data.key,
      name: parsed.data.name,
      status: parsed.data.status as AutomationJobStatus,
      trigger: parsed.data.trigger as AutomationJobTrigger,
      integration: parsed.data.integration
    });

    res.status(201).json({
      item: created,
      meta: {
        message: "automation job created"
      }
    });
  } catch (error) {
    next(error);
  }
});
