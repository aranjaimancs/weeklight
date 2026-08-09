import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getServerEnvironment } from "./env";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./session";

export async function hasPlannerSession(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const environment = getServerEnvironment();
    return verifySessionToken(token, environment.PLANNER_SESSION_SECRET) !== null;
  } catch {
    return false;
  }
}

export async function requirePlannerSession(): Promise<NextResponse | null> {
  if (await hasPlannerSession()) return null;
  return NextResponse.json(
    { message: "Enter your planner code to open Weeklight." },
    { status: 401 },
  );
}
