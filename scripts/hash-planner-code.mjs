import { randomBytes, scryptSync } from "node:crypto";

const code = process.argv[2];
if (!code) {
  console.error('Usage: npm run hash-code -- "your private planner code"');
  process.exitCode = 1;
} else {
  const salt = randomBytes(16);
  const digest = scryptSync(code, salt, 32);
  console.log(`scrypt-v1$${salt.toString("base64url")}$${digest.toString("base64url")}`);
}
