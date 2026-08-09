import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const HASH_PREFIX = "scrypt-v1";
const SESSION_VERSION = 1;
export const SESSION_COOKIE_NAME = "weeklight_planner";
export const SESSION_DAYS = 90;

export type VerifiedSession = {
  version: 1;
  expiresAt: number;
};

export async function hashPlannerCode(code: string, suppliedSalt?: Buffer): Promise<string> {
  const salt = suppliedSalt ?? randomBytes(16);
  const digest = scryptSync(code, salt, 32);
  return [HASH_PREFIX, salt.toString("base64url"), digest.toString("base64url")].join("$");
}

export async function verifyPlannerCode(code: string, storedHash: string): Promise<boolean> {
  try {
    const [prefix, encodedSalt, encodedDigest, extra] = storedHash.split("$");
    if (prefix !== HASH_PREFIX || !encodedSalt || !encodedDigest || extra) return false;

    const salt = Buffer.from(encodedSalt, "base64url");
    const expected = Buffer.from(encodedDigest, "base64url");
    const actual = scryptSync(code, salt, expected.length);
    return expected.length > 0 && expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function createSessionToken(secret: string, now = new Date()): string {
  const payload = Buffer.from(
    JSON.stringify({ v: SESSION_VERSION, exp: now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1_000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

export function verifySessionToken(
  token: string | null | undefined,
  secret: string,
  now = new Date(),
): VerifiedSession | null {
  try {
    if (!token) return null;
    const [payload, signature, extra] = token.split(".");
    if (!payload || !signature || extra) return null;

    const expected = Buffer.from(sign(payload, secret), "base64url");
    const actual = Buffer.from(signature, "base64url");
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      v?: unknown;
      exp?: unknown;
    };
    if (decoded.v !== SESSION_VERSION || typeof decoded.exp !== "number" || decoded.exp <= now.getTime()) {
      return null;
    }

    return { version: 1, expiresAt: decoded.exp };
  } catch {
    return null;
  }
}
