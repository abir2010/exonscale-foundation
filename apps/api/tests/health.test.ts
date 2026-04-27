import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app";

describe("health route", () => {
  it("returns ok", async () => {
    const response = await request(app).get("/healthz");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
    expect(response.body.service).toBe("exonscale-api");
    expect(response.body.checks.mongo).toBeDefined();
    expect(response.headers["x-request-id"]).toBeTypeOf("string");
  });
});
