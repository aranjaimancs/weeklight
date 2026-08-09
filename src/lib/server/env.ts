import "server-only";
import { z } from "zod";

const serverEnvironmentSchema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20),
  PLANNER_CODE_HASH: z.string().startsWith("scrypt-v1$"),
  PLANNER_SESSION_SECRET: z.string().min(32),
});

export type ServerEnvironment = z.infer<typeof serverEnvironmentSchema>;

let cachedEnvironment: ServerEnvironment | undefined;

export function getServerEnvironment(): ServerEnvironment {
  if (cachedEnvironment) return cachedEnvironment;

  const parsed = serverEnvironmentSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error("Weeklight's private setup is incomplete. Check the server environment variables.");
  }
  cachedEnvironment = parsed.data;
  return cachedEnvironment;
}
