import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { PlannerDataError } from "./planner-repository";

export function friendlyErrorResponse(error: unknown): NextResponse {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { message: error.issues[0]?.message ?? "Check the highlighted details and try again." },
      { status: 400 },
    );
  }
  if (error instanceof PlannerDataError) {
    return NextResponse.json({ message: error.message }, { status: 503 });
  }
  return NextResponse.json(
    { message: "Weeklight couldn’t save that just yet. Check your connection and try again." },
    { status: 500 },
  );
}

export async function readRequestBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ZodError([{ code: "custom", path: [], message: "Check the details and try again." }]);
  }
}
