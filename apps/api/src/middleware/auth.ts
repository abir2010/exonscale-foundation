import { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { HttpError } from "../lib/http-error";

const TOKEN_PREFIX = "Bearer ";

export function v1AuthMiddleware(req: Request, _res: Response, next: NextFunction): void {
  if (!env.API_AUTH_TOKEN && !env.CRON_SECRET) {
    next();
    return;
  }

  const authHeader = req.header("authorization");
  if (!authHeader || !authHeader.startsWith(TOKEN_PREFIX)) {
    next(new HttpError(401, "unauthorized", "Missing bearer token."));
    return;
  }

  const token = authHeader.slice(TOKEN_PREFIX.length).trim();
  const validTokens = [env.API_AUTH_TOKEN, env.CRON_SECRET].filter(
    (candidate): candidate is string => Boolean(candidate)
  );
  if (!validTokens.includes(token)) {
    next(new HttpError(403, "forbidden", "Invalid API token."));
    return;
  }

  next();
}
