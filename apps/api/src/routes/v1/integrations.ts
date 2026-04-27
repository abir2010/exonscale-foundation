import { Router } from "express";

export const integrationsRouter = Router();

integrationsRouter.get("/providers", (_req, res) => {
  res.status(200).json({
    items: [
      { key: "slack", category: "communication", status: "ready" },
      { key: "sendgrid", category: "email", status: "ready" },
      { key: "resend", category: "email", status: "ready" },
      { key: "hubspot", category: "crm", status: "planned" }
    ],
    meta: {
      message: "integration provider catalog"
    }
  });
});

integrationsRouter.get("/connections", (_req, res) => {
  res.status(200).json({
    items: [],
    meta: {
      message: "tenant integration connections endpoint scaffolded"
    }
  });
});
