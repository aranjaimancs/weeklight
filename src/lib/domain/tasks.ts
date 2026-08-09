import { endOfWeek, isAfter, isBefore, isSameDay } from "date-fns";
import { fromDateKey } from "./dates";
import type { PlannerTask } from "./types";

export function sortTasks(tasks: readonly PlannerTask[]): PlannerTask[] {
  return [...tasks].sort((left, right) => {
    const dateOrder = left.dueDate.localeCompare(right.dueDate);
    if (dateOrder !== 0) return dateOrder;

    if (left.dueTime && !right.dueTime) return -1;
    if (!left.dueTime && right.dueTime) return 1;
    if (left.dueTime && right.dueTime) {
      const timeOrder = left.dueTime.localeCompare(right.dueTime);
      if (timeOrder !== 0) return timeOrder;
    }

    const createdOrder = left.createdAt.localeCompare(right.createdAt);
    return createdOrder || left.id.localeCompare(right.id);
  });
}

export type TaskGroupLabel = "Overdue" | "Today" | "Tomorrow" | "This Week" | "Later";

export type TaskGroup = {
  label: TaskGroupLabel;
  tasks: PlannerTask[];
};

export function groupAllTasks(tasks: readonly PlannerTask[], now = new Date()): TaskGroup[] {
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const weekEnd = endOfWeek(now, { weekStartsOn: 0 });
  const buckets = new Map<TaskGroupLabel, PlannerTask[]>();

  for (const task of sortTasks(tasks.filter((item) => !item.completed))) {
    const due = fromDateKey(task.dueDate);
    let label: TaskGroupLabel;

    if (isBefore(due, new Date(now.getFullYear(), now.getMonth(), now.getDate()))) label = "Overdue";
    else if (isSameDay(due, now)) label = "Today";
    else if (isSameDay(due, tomorrow)) label = "Tomorrow";
    else if (!isAfter(due, weekEnd)) label = "This Week";
    else label = "Later";

    buckets.set(label, [...(buckets.get(label) ?? []), task]);
  }

  const order: TaskGroupLabel[] = ["Overdue", "Today", "Tomorrow", "This Week", "Later"];
  return order.flatMap((label) => {
    const grouped = buckets.get(label);
    return grouped?.length ? [{ label, tasks: grouped }] : [];
  });
}
