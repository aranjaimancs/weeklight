import { NextResponse } from "next/server";
import { createTaskSchema } from "@/lib/domain/validation";
import { requirePlannerSession } from "@/lib/server/guard";
import { getPlannerRepository } from "@/lib/server/planner-repository";
import { friendlyErrorResponse, readRequestBody } from "@/lib/server/responses";

export async function POST(request: Request) {
  const denial = await requirePlannerSession();
  if (denial) return denial;
  try {
    const input = createTaskSchema.parse(await readRequestBody(request));
    return NextResponse.json(await getPlannerRepository().createTask(input), { status: 201 });
  } catch (error) {
    return friendlyErrorResponse(error);
  }
}
