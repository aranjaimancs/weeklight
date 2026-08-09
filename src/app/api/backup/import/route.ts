import { NextResponse } from "next/server";
import { plannerBackupSchema } from "@/lib/domain/backup";
import { requirePlannerSession } from "@/lib/server/guard";
import { getPlannerRepository } from "@/lib/server/planner-repository";
import { friendlyErrorResponse, readRequestBody } from "@/lib/server/responses";

export async function POST(request: Request) {
  const denial = await requirePlannerSession();
  if (denial) return denial;
  try {
    const backup = plannerBackupSchema.parse(await readRequestBody(request));
    return NextResponse.json(await getPlannerRepository().importBackup(backup));
  } catch (error) {
    return friendlyErrorResponse(error);
  }
}
