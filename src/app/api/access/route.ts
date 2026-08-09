import { NextResponse } from "next/server";
import { plannerCodeSchema } from "@/lib/domain/validation";
import { getServerEnvironment } from "@/lib/server/env";
import { friendlyErrorResponse, readRequestBody } from "@/lib/server/responses";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_DAYS,
  verifyPlannerCode,
} from "@/lib/server/session";

export async function POST(request: Request) {
  try {
    const input = plannerCodeSchema.parse(await readRequestBody(request));
    const environment = getServerEnvironment();
    if (!(await verifyPlannerCode(input.code, environment.PLANNER_CODE_HASH))) {
      return NextResponse.json({ message: "That planner code doesn’t match." }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, createSessionToken(environment.PLANNER_SESSION_SECRET), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: SESSION_DAYS * 24 * 60 * 60,
    });
    return response;
  } catch (error) {
    return friendlyErrorResponse(error);
  }
}
