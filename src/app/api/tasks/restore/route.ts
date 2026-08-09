import { NextResponse } from "next/server";
import { backupTaskSchema } from "@/lib/domain/backup";
import { requirePlannerSession } from "@/lib/server/guard";
import { getPlannerRepository } from "@/lib/server/planner-repository";
import { friendlyErrorResponse, readRequestBody } from "@/lib/server/responses";

export async function POST(request: Request) {
  const denial = await requirePlannerSession();
  if (denial) return denial;
  try {
    const task = backupTaskSchema.parse(await readRequestBody(request));
    return NextResponse.json(await getPlannerRepository().restoreTask(task));
  } catch (error) {
    return friendlyErrorResponse(error);
  }
}
