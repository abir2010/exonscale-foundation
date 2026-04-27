import { NextFunction, Request, Response } from "express";
import { HttpError } from "../lib/http-error";

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (error instanceof HttpError) {
    res.status(error.statusCode).json({
      error: error.code,
      message: error.message,
      details: error.details,
      requestId: res.locals.requestId
    });
    return;
  }

  console.error("unhandled error", error);
  res.status(500).json({
    error: "internal_server_error",
    message: "An unexpected error occurred.",
    requestId: res.locals.requestId
  });
}
