import { beforeAll, describe, expect, it, vi } from "vitest";
import { createSessionToken, SESSION_COOKIE_NAME } from "./session";

const cookiesMock = vi.fn();
vi.mock("next/headers", () => ({ cookies: cookiesMock }));

describe("protected planner session guard", () => {
  const secret = "independent-session-secret-that-is-long-enough-for-tests";

  beforeAll(() => {
    vi.stubEnv("SUPABASE_URL", "https://weeklight-test.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role-key-for-weeklight-tests-only");
    vi.stubEnv("PLANNER_CODE_HASH", "scrypt-v1$placeholder$placeholder");
    vi.stubEnv("PLANNER_SESSION_SECRET", secret);
  });

  it("rejects a planner request without a device session", async () => {
    cookiesMock.mockResolvedValue({ get: vi.fn().mockReturnValue(undefined) });
    const { requirePlannerSession } = await import("./guard");

    const response = await requirePlannerSession();
    expect(response?.status).toBe(401);
    await expect(response?.json()).resolves.toEqual({ message: "Enter your planner code to open Weeklight." });
  });

  it("allows a correctly signed unexpired device session", async () => {
    const token = createSessionToken(secret);
    cookiesMock.mockResolvedValue({
      get: vi.fn((name: string) => name === SESSION_COOKIE_NAME ? { value: token } : undefined),
    });
    const { requirePlannerSession } = await import("./guard");

    await expect(requirePlannerSession()).resolves.toBeNull();
  });
});
