import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1).default("mongodb://localhost:27017/exonscale"),
  CORS_ORIGIN: z.string().min(1).default("http://localhost:3000"),
  API_AUTH_TOKEN: z.string().trim().min(1).optional(),
  CRON_SECRET: z.string().trim().min(1).optional(),
  RESEND_API_KEY: z.string().trim().min(1).optional(),
  OUTREACH_LOOP_ENABLED: z.coerce.boolean().default(true),
  OUTREACH_DISPATCH_INTERVAL_MS: z.coerce.number().int().min(500).default(5000),
  OUTREACH_DISPATCH_BATCH_SIZE: z.coerce.number().int().min(1).max(100).default(20)
});

export const env = envSchema.parse(process.env);
