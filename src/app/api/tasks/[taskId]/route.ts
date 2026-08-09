import { NextResponse } from "next/server";
import { taskIdSchema, updateTaskSchema } from "@/lib/domain/validation";
import { requirePlannerSession } from "@/lib/server/guard";
import { getPlannerRepository } from "@/lib/server/planner-repository";
import { friendlyErrorResponse, readRequestBody } from "@/lib/server/responses";

type TaskContext = { params: Promise<{ taskId: string }> };

export async function PATCH(request: Request, context: TaskContext) {
  const denial = await requirePlannerSession();
  if (denial) return denial;
  try {
    const taskId = taskIdSchema.parse((await context.params).taskId);
    const input = updateTaskSchema.parse(await readRequestBody(request));
    return NextResponse.json(await getPlannerRepository().updateTask(taskId, input));
  } catch (error) {
    return friendlyErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: TaskContext) {
  const denial = await requirePlannerSession();
  if (denial) return denial;
  try {
    const taskId = taskIdSchema.parse((await context.params).taskId);
    return NextResponse.json(await getPlannerRepository().deleteTask(taskId));
  } catch (error) {
    return friendlyErrorResponse(error);
  }
}
