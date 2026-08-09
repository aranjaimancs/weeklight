import { describe, expect, it } from "vitest";
import {
  createSessionToken,
  hashPlannerCode,
  verifyPlannerCode,
  verifySessionToken,
} from "./session";

describe("planner-code verification", () => {
  it("accepts the configured code and rejects a different code", async () => {
    const hash = await hashPlannerCode("library-sunrise", Buffer.alloc(16, 7));

    await expect(verifyPlannerCode("library-sunrise", hash)).resolves.toBe(true);
    await expect(verifyPlannerCode("library-sunset", hash)).resolves.toBe(false);
  });

  it("rejects a malformed stored hash", async () => {
    await expect(verifyPlannerCode("anything", "not-a-code-hash")).resolves.toBe(false);
  });
});

describe("device sessions", () => {
  const secret = "a-long-independent-session-secret-with-more-than-32-characters";
  const now = new Date("2026-08-08T12:00:00.000Z");

  it("accepts a signed token before its 90-day expiry", () => {
    const token = createSessionToken(secret, now);

    expect(verifySessionToken(token, secret, new Date("2026-11-05T11:59:59.000Z"))).toEqual({
      version: 1,
      expiresAt: Date.parse("2026-11-06T12:00:00.000Z"),
    });
  });

  it("rejects an expired or tampered token", () => {
    const token = createSessionToken(secret, now);
    const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;

    expect(verifySessionToken(token, secret, new Date("2026-11-06T12:00:01.000Z"))).toBeNull();
    expect(verifySessionToken(tampered, secret, now)).toBeNull();
    expect(verifySessionToken(token, `${secret}-rotated`, now)).toBeNull();
  });
});
