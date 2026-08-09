import { NextResponse } from "next/server";
import { courseUpdateSchema } from "@/lib/domain/validation";
import { requirePlannerSession } from "@/lib/server/guard";
import { getPlannerRepository } from "@/lib/server/planner-repository";
import { friendlyErrorResponse, readRequestBody } from "@/lib/server/responses";
import { z } from "zod";

type CourseContext = { params: Promise<{ courseId: string }> };

export async function PATCH(request: Request, context: CourseContext) {
  const denial = await requirePlannerSession();
  if (denial) return denial;
  try {
    const courseId = z.uuid().parse((await context.params).courseId);
    const input = courseUpdateSchema.parse(await readRequestBody(request));
    return NextResponse.json(await getPlannerRepository().updateCourse(courseId, input));
  } catch (error) {
    return friendlyErrorResponse(error);
  }
}
