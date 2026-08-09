import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServerEnvironment } from "./env";

let serverClient: SupabaseClient | undefined;

export function getSupabaseServerClient(): SupabaseClient {
  if (serverClient) return serverClient;
  const environment = getServerEnvironment();

  serverClient = createClient(environment.SUPABASE_URL, environment.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { "X-Client-Info": "weeklight-server" } },
  });
  return serverClient;
}
