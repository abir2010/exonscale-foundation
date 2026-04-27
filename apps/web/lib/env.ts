import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z.string().url().default("http://localhost:4000"),
  NEXT_PUBLIC_APP_ENV: z.enum(["development", "staging", "production"]).default("development"),
  NEXT_PUBLIC_API_TIMEOUT_MS: z.coerce.number().int().min(500).max(30000).default(5000)
});

export const env = schema.parse({
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_API_TIMEOUT_MS: process.env.NEXT_PUBLIC_API_TIMEOUT_MS
});

export type AuthEnforcementMode = "off" | "soft" | "strict";

export function getAuthEnforcementMode(): AuthEnforcementMode {
  const mode = process.env.EXONSCALE_AUTH_ENFORCEMENT;

  if (mode === "soft" || mode === "strict") {
    return mode;
  }

  return "off";
}
