import request from "supertest";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

describe("v1 auth middleware", () => {
  const previousToken = process.env.API_AUTH_TOKEN;
  const previousCronSecret = process.env.CRON_SECRET;

  beforeAll(() => {
    process.env.API_AUTH_TOKEN = "test-token";
    process.env.CRON_SECRET = "cron-token";
  });

  afterAll(() => {
    if (previousToken === undefined) {
      delete process.env.API_AUTH_TOKEN;
    } else {
      process.env.API_AUTH_TOKEN = previousToken;
    }

    if (previousCronSecret === undefined) {
      delete process.env.CRON_SECRET;
    } else {
      process.env.CRON_SECRET = previousCronSecret;
    }
  });

  it("rejects missing bearer token", async () => {
    vi.resetModules();
    const { app } = await import("../src/app");
    const response = await request(app).get("/api/v1");

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("unauthorized");
  });

  it("rejects invalid bearer token", async () => {
    vi.resetModules();
    const { app } = await import("../src/app");
    const response = await request(app)
      .get("/api/v1")
      .set("authorization", "Bearer wrong-token");

    expect(response.status).toBe(403);
    expect(response.body.error).toBe("forbidden");
  });

  it("allows valid bearer token", async () => {
    vi.resetModules();
    const { app } = await import("../src/app");
    const response = await request(app)
      .get("/api/v1")
      .set("authorization", "Bearer test-token");

    expect(response.status).toBe(200);
    expect(response.body.version).toBe("v1");
  });

  it("allows valid cron secret token", async () => {
    vi.resetModules();
    const { app } = await import("../src/app");
    const response = await request(app)
      .get("/api/v1")
      .set("authorization", "Bearer cron-token");

    expect(response.status).toBe(200);
    expect(response.body.version).toBe("v1");
  });
});
