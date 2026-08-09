import type { ValidPlannerBackup } from "@/lib/domain/backup";
import type { PlannerSnapshot, PlannerTask } from "@/lib/domain/types";
import type { ValidCourseUpdate, ValidCreateTask, ValidUpdateTask } from "@/lib/domain/validation";

export class PlannerRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PlannerRequestError";
  }
}

async function plannerRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: init?.body ? { "Content-Type": "application/json", ...init.headers } : init?.headers,
  });
  const body = (await response.json().catch(() => null)) as (T & { message?: string }) | null;
  if (!response.ok) {
    throw new PlannerRequestError(body?.message ?? "Weeklight couldn’t save that just yet. Try again in a moment.");
  }
  if (!body) throw new PlannerRequestError("Weeklight couldn’t read that response. Try again in a moment.");
  return body;
}

export const plannerApi = {
  refresh: () => plannerRequest<PlannerSnapshot>("/api/planner", { cache: "no-store" }),
  createTask: (input: ValidCreateTask) =>
    plannerRequest<PlannerSnapshot>("/api/tasks", { method: "POST", body: JSON.stringify(input) }),
  updateTask: (taskId: string, input: ValidUpdateTask) =>
    plannerRequest<PlannerSnapshot>(`/api/tasks/${taskId}`, { method: "PATCH", body: JSON.stringify(input) }),
  deleteTask: (taskId: string) =>
    plannerRequest<PlannerSnapshot>(`/api/tasks/${taskId}`, { method: "DELETE" }),
  restoreTask: (task: PlannerTask) =>
    plannerRequest<PlannerSnapshot>("/api/tasks/restore", {
      method: "POST",
      body: JSON.stringify({ ...task, course: null }),
    }),
  updateCourse: (courseId: string, input: ValidCourseUpdate) =>
    plannerRequest<PlannerSnapshot>(`/api/courses/${courseId}`, { method: "PATCH", body: JSON.stringify(input) }),
  updatePreferences: (showCompleted: boolean) =>
    plannerRequest<PlannerSnapshot>("/api/preferences", {
      method: "PATCH",
      body: JSON.stringify({ showCompleted }),
    }),
  getBackup: () => plannerRequest<ValidPlannerBackup>("/api/backup", { cache: "no-store" }),
  importBackup: (backup: ValidPlannerBackup) =>
    plannerRequest<PlannerSnapshot>("/api/backup/import", { method: "POST", body: JSON.stringify(backup) }),
};
