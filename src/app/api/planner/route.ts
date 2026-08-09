import { NextResponse } from "next/server";
import { requirePlannerSession } from "@/lib/server/guard";
import { getPlannerRepository } from "@/lib/server/planner-repository";
import { friendlyErrorResponse } from "@/lib/server/responses";

export async function GET() {
  const denial = await requirePlannerSession();
  if (denial) return denial;
  try {
    return NextResponse.json(await getPlannerRepository().getSnapshot());
  } catch (error) {
    return friendlyErrorResponse(error);
  }
}
