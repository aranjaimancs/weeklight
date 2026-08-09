import { beforeAll, describe, expect, it, vi } from "vitest";
import { hashPlannerCode } from "@/lib/server/session";

describe("planner access route", () => {
  beforeAll(async () => {
    vi.stubEnv("SUPABASE_URL", "https://weeklight-test.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role-key-for-weeklight-tests-only");
    vi.stubEnv("PLANNER_CODE_HASH", await hashPlannerCode("library-sunrise", Buffer.alloc(16, 3)));
    vi.stubEnv("PLANNER_SESSION_SECRET", "independent-session-secret-that-is-long-enough-for-tests");
  });

  it("sets a long-lived HTTP-only same-site cookie for the right code", async () => {
    const { POST } = await import("./route");
    const response = await POST(new Request("http://localhost/api/access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "library-sunrise" }),
    }));

    expect(response.status).toBe(200);
    const cookie = response.headers.get("set-cookie");
    expect(cookie).toContain("weeklight_planner=");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=strict");
    expect(cookie).toContain("Max-Age=7776000");
  }, 30_000);

  it("does not create a session for a wrong code", async () => {
    const { POST } = await import("./route");
    const response = await POST(new Request("http://localhost/api/access", {
      method: "POST",
      body: JSON.stringify({ code: "wrong-code" }),
    }));

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ message: "That planner code doesn’t match." });
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});
