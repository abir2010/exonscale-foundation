import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app";

describe("integrations routes", () => {
  it("lists supported providers", async () => {
    const response = await request(app).get("/api/v1/integrations/providers");

    expect(response.status).toBe(200);
    expect(response.body.items.length).toBeGreaterThan(0);
    expect(response.body.items[0]).toHaveProperty("key");
  });
});
