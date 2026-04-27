import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app";

describe("automation jobs route", () => {
  it("returns job list payload", async () => {
    const response = await request(app).get("/api/v1/automation/jobs");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.items)).toBe(true);
    expect(response.body.meta.message).toBe("automation jobs fetched");
  });

  it("rejects invalid query params", async () => {
    const response = await request(app).get("/api/v1/automation/jobs?limit=9999");

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("invalid_query");
    expect(response.body.requestId).toBeTypeOf("string");
  });

  it("returns a typed error when creating jobs without db connection", async () => {
    const response = await request(app).post("/api/v1/automation/jobs").send({
      key: "incident-sync",
      name: "Incident Sync",
      status: "active",
      trigger: "event"
    });

    expect(response.status).toBe(503);
    expect(response.body.error).toBe("database_unavailable");
  });

  it("returns a single fallback job payload when db is disconnected", async () => {
    const response = await request(app).get("/api/v1/automation/jobs/scaffold-email-digest");

    expect(response.status).toBe(200);
    expect(response.body.item.key).toBe("email-digest");
    expect(response.body.meta.message).toBe("automation job fetched");
  });

  it("returns not_found for unknown job id in fallback mode", async () => {
    const response = await request(app).get("/api/v1/automation/jobs/does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("job_not_found");
  });

  it("rejects empty patch payload", async () => {
    const response = await request(app).patch("/api/v1/automation/jobs/scaffold-email-digest").send({});

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("invalid_body");
  });

  it("returns a typed error when updating jobs without db connection", async () => {
    const response = await request(app).patch("/api/v1/automation/jobs/scaffold-email-digest").send({
      status: "active"
    });

    expect(response.status).toBe(503);
    expect(response.body.error).toBe("database_unavailable");
  });

  it("returns a typed error when deleting jobs without db connection", async () => {
    const response = await request(app).delete("/api/v1/automation/jobs/scaffold-email-digest");

    expect(response.status).toBe(503);
    expect(response.body.error).toBe("database_unavailable");
  });
});
