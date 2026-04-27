import { Router } from "express";
import { automationRouter } from "./v1/automation";
import { integrationsRouter } from "./v1/integrations";
import { outreachRouter } from "./v1/outreach";

export const v1Router = Router();

v1Router.get("/", (_req, res) => {
  res.status(200).json({
    service: "exonscale-api",
    version: "v1",
    capabilities: [
      "automation.jobs.read",
      "automation.jobs.write",
      "integrations.catalog.read",
      "outreach.messages.write",
      "outreach.dispatch.write"
    ]
  });
});

v1Router.use("/automation", automationRouter);
v1Router.use("/integrations", integrationsRouter);
v1Router.use("/outreach", outreachRouter);
