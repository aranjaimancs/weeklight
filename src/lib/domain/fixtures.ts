import { addDays } from "date-fns";
import { getWeekStart, toDateKey } from "./dates";
import type { Course, PlannerSnapshot, PlannerTask } from "./types";

export function createDevelopmentSnapshot(now = new Date()): PlannerSnapshot {
  const weekStart = getWeekStart(now);
  const createdAt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8).toISOString();
  const courses: Course[] = [
    ["10000000-0000-4000-8000-000000000001", "ECON 410", "lavender"],
    ["10000000-0000-4000-8000-000000000002", "COMP 210", "blue"],
    ["10000000-0000-4000-8000-000000000003", "BUSI 102", "rose"],
    ["10000000-0000-4000-8000-000000000004", "HNUR 305", "sage"],
  ].map(([id, name, color]) => ({ id, name, color: color as Course["color"], createdAt, updatedAt: createdAt }));

  const task = (
    id: string,
    title: string,
    courseIndex: number,
    dueDate: Date,
    dueTime: string | null = null,
    assignmentUrl: string | null = null,
  ): PlannerTask => ({
    id,
    title,
    courseId: courses[courseIndex].id,
    course: courses[courseIndex],
    dueDate: toDateKey(dueDate),
    dueTime,
    assignmentUrl,
    notes: null,
    completed: false,
    completedAt: null,
    createdAt,
    updatedAt: createdAt,
  });

  return {
    courses,
    tasks: [
      task("20000000-0000-4000-8000-000000000001", "Problem Set 4", 0, addDays(weekStart, 3), "23:59", "https://canvas.school.edu/assignments/problem-set-4"),
      task("20000000-0000-4000-8000-000000000002", "Quiz Review", 1, addDays(now, 1)),
      task("20000000-0000-4000-8000-000000000003", "Case Reading", 2, addDays(weekStart, 5)),
      task("20000000-0000-4000-8000-000000000004", "Vocabulary Review", 3, addDays(weekStart, 10)),
    ],
    preferences: { showCompleted: true },
    syncedAt: new Date().toISOString(),
  };
}
