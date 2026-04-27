import { Router } from "express";
import mongoose from "mongoose";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  const mongoState =
    mongoose.connection.readyState === 1
      ? "connected"
      : mongoose.connection.readyState === 2
        ? "connecting"
        : "disconnected";

  res.status(200).json({
    status: "ok",
    service: "exonscale-api",
    timestamp: new Date().toISOString(),
    uptimeSec: Math.floor(process.uptime()),
    checks: {
      mongo: mongoState
    }
  });
});
