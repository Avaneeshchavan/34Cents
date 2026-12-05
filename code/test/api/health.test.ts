import { describe, expect, it } from "vitest";
import { buildServer } from "../../backend/src/server";

describe("GET /api/health", () => {
  it("answers ok", async () => {
    const app = buildServer();
    const res = await app.inject({ method: "GET", url: "/api/health" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
    await app.close();
  });
});
