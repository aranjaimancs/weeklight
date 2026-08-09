import { NextResponse } from "next/server";
import { preferencesSchema } from "@/lib/domain/validation";
import { requirePlannerSession } from "@/lib/server/guard";
import { getPlannerRepository } from "@/lib/server/planner-repository";
import { friendlyErrorResponse, readRequestBody } from "@/lib/server/responses";

export async function PATCH(request: Request) {
  const denial = await requirePlannerSession();
  if (denial) return denial;
  try {
    const input = preferencesSchema.parse(await readRequestBody(request));
    return NextResponse.json(await getPlannerRepository().updatePreferences(input.showCompleted));
  } catch (error) {
    return friendlyErrorResponse(error);
  }
}
