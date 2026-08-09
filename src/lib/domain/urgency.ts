import { differenceInCalendarDays } from "date-fns";
import { getTaskDeadline } from "./dates";
import type { PlannerTask } from "./types";

export type TaskUrgency =
  | "safe"
  | "approaching"
  | "soon"
  | "twoDays"
  | "tomorrow"
  | "today"
  | "overdue"
  | "completed";

export const URGENCY_LABELS: Record<TaskUrgency, string> = {
  safe: "More than a week",
  approaching: "This week",
  soon: "Coming soon",
  twoDays: "2 days",
  tomorrow: "Tomorrow",
  today: "Today",
  overdue: "Overdue",
  completed: "Completed",
};

export function getTaskUrgency(task: PlannerTask, now = new Date()): TaskUrgency {
  if (task.completed) return "completed";

  const deadline = getTaskDeadline(task.dueDate, task.dueTime);
  if (deadline.getTime() < now.getTime()) return "overdue";

  const remainingDays = differenceInCalendarDays(deadline, now);
  if (remainingDays === 0) return "today";
  if (remainingDays === 1) return "tomorrow";
  if (remainingDays === 2) return "twoDays";
  if (remainingDays <= 4) return "soon";
  if (remainingDays <= 7) return "approaching";
  return "safe";
}
