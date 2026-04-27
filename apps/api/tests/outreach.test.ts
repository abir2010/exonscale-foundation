import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app";
import { __resetOutreachFallbackStateForTests } from "../src/services/outreach-service";

describe("outreach routes", () => {
  beforeEach(() => {
    __resetOutreachFallbackStateForTests();
  });

  it("queues an outreach message", async () => {
    const response = await request(app).post("/api/v1/outreach/messages").send({
      idempotencyKey: "welcome-001",
      toEmail: "lead@example.com",
      fromEmail: "ops@exonscale.dev",
      subject: "Welcome",
      html: "<p>Hi there</p>",
      scheduledAt: "2026-01-01T00:00:00.000Z"
    });

    expect(response.status).toBe(201);
    expect(response.body.item.status).toBe("queued");
    expect(response.body.meta.deduplicated).toBe(false);
  });

  it("deduplicates by idempotency key", async () => {
    const payload = {
      idempotencyKey: "dedupe-abc",
      toEmail: "lead@example.com",
      fromEmail: "ops@exonscale.dev",
      subject: "Follow up",
      html: "<p>Ping</p>"
    };

    const first = await request(app).post("/api/v1/outreach/messages").send(payload);
    const second = await request(app).post("/api/v1/outreach/messages").send(payload);

    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    expect(second.body.item.id).toBe(first.body.item.id);
    expect(second.body.meta.deduplicated).toBe(true);
  });

  it("dispatches only due messages", async () => {
    await request(app).post("/api/v1/outreach/messages").send({
      idempotencyKey: "due-msg",
      toEmail: "now@example.com",
      fromEmail: "ops@exonscale.dev",
      subject: "Due",
      html: "<p>Due</p>",
      scheduledAt: "2026-01-01T00:00:00.000Z"
    });

    await request(app).post("/api/v1/outreach/messages").send({
      idempotencyKey: "future-msg",
      toEmail: "later@example.com",
      fromEmail: "ops@exonscale.dev",
      subject: "Later",
      html: "<p>Later</p>",
      scheduledAt: "2099-01-01T00:00:00.000Z"
    });

    const dispatch = await request(app).post("/api/v1/outreach/dispatch").send({
      now: "2026-04-27T00:00:00.000Z",
      limit: 10
    });

    expect(dispatch.status).toBe(200);
    expect(dispatch.body.item.claimed).toBe(1);
    expect(dispatch.body.item.sent).toBe(1);
    expect(dispatch.body.item.failed).toBe(0);
  });

  it("supports cron-style GET dispatch", async () => {
    const response = await request(app).get("/api/v1/outreach/dispatch?limit=5");

    expect(response.status).toBe(200);
    expect(response.body.meta.message).toBe("outreach dispatch completed");
  });
});
