import { type NextFunction, type Response, Router } from "express";
import { z } from "zod";
import { HttpError } from "../../lib/http-error";
import { dispatchDueOutreachMessages } from "../../services/outreach-engine";
import { enqueueOutreachMessage } from "../../services/outreach-service";

export const outreachRouter = Router();

const enqueueOutreachBodySchema = z.object({
  idempotencyKey: z.string().trim().min(3).max(120).optional(),
  toEmail: z.string().trim().email(),
  fromEmail: z.string().trim().email(),
  subject: z.string().trim().min(2).max(200),
  html: z.string().min(1).max(100_000),
  text: z.string().max(100_000).optional(),
  scheduledAt: z.string().datetime().optional(),
  maxAttempts: z.coerce.number().int().min(1).max(10).default(3)
});

const dispatchBodySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  now: z.string().datetime().optional()
});

const dispatchQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  now: z.string().datetime().optional()
});

outreachRouter.post("/messages", async (req, res, next) => {
  try {
    const parsed = enqueueOutreachBodySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "invalid_body", "Invalid outreach payload.", parsed.error.flatten());
    }

    const scheduledAt = parsed.data.scheduledAt ?? new Date().toISOString();

    const outcome = await enqueueOutreachMessage({
      idempotencyKey: parsed.data.idempotencyKey,
      toEmail: parsed.data.toEmail,
      fromEmail: parsed.data.fromEmail,
      subject: parsed.data.subject,
      html: parsed.data.html,
      text: parsed.data.text,
      scheduledAt,
      maxAttempts: parsed.data.maxAttempts
    });

    res.status(outcome.deduplicated ? 200 : 201).json({
      item: outcome.item,
      meta: {
        message: outcome.deduplicated
          ? "outreach message already queued via idempotency key"
          : "outreach message queued",
        deduplicated: outcome.deduplicated
      }
    });
  } catch (error) {
    next(error);
  }
});

outreachRouter.post("/dispatch", async (req, res, next) => {
  await handleDispatch(req.body ?? {}, res, next);
});

outreachRouter.get("/dispatch", async (req, res, next) => {
  const parsedQuery = dispatchQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    next(new HttpError(400, "invalid_query", "Invalid dispatch query.", parsedQuery.error.flatten()));
    return;
  }

  await handleDispatch(parsedQuery.data, res, next);
});

async function handleDispatch(
  rawInput: unknown,
  res: Response,
  next: NextFunction
) {
  try {
    const parsed = dispatchBodySchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new HttpError(400, "invalid_body", "Invalid dispatch payload.", parsed.error.flatten());
    }

    const now = parsed.data.now ? new Date(parsed.data.now) : new Date();
    if (Number.isNaN(now.getTime())) {
      throw new HttpError(400, "invalid_body", "now must be a valid ISO timestamp.");
    }

    const result = await dispatchDueOutreachMessages({
      limit: parsed.data.limit,
      now
    });

    res.status(200).json({
      item: result,
      meta: {
        message: "outreach dispatch completed"
      }
    });
  } catch (error) {
    next(error);
  }
}
