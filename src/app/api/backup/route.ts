import { NextResponse } from "next/server";
import { createPlannerBackup } from "@/lib/domain/backup";
import { requirePlannerSession } from "@/lib/server/guard";
import { getPlannerRepository } from "@/lib/server/planner-repository";
import { friendlyErrorResponse } from "@/lib/server/responses";

export async function GET() {
  const denial = await requirePlannerSession();
  if (denial) return denial;
  try {
    const backup = createPlannerBackup(await getPlannerRepository().getSnapshot());
    return NextResponse.json(backup, {
      headers: { "Content-Disposition": `attachment; filename="weeklight-backup-${backup.exportedAt.slice(0, 10)}.weeklight"` },
    });
  } catch (error) {
    return friendlyErrorResponse(error);
  }
}
