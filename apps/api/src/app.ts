import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import { v1AuthMiddleware } from "./middleware/auth";
import { errorHandler } from "./middleware/error-handler";
import { requestIdMiddleware } from "./middleware/request-id";
import { healthRouter } from "./routes/health";
import { v1Router } from "./routes/v1";

export const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(requestIdMiddleware);
morgan.token("request-id", (_req, res) => (res.getHeader("x-request-id") as string) ?? "n/a");
app.use(morgan(':method :url :status :res[content-length] - :response-time ms req_id=:request-id'));

app.use("/healthz", healthRouter);
app.use("/api/v1", v1AuthMiddleware);
app.use("/api/v1", v1Router);

app.use((_req, res) => {
  res.status(404).json({
    error: "not_found",
    message: "Route not found.",
    requestId: res.locals.requestId
  });
});

app.use(errorHandler);
