import { describe, expect, it } from "vitest";
import type { PlannerTask } from "./types";
import { getTaskUrgency } from "./urgency";

const task = (dueDate: string, dueTime: string | null = null): PlannerTask => ({
  id: "00000000-0000-4000-8000-000000000001",
  title: "Read chapter",
  courseId: null,
  course: null,
  dueDate,
  dueTime,
  assignmentUrl: null,
  notes: null,
  completed: false,
  completedAt: null,
  createdAt: "2026-08-01T12:00:00.000Z",
  updatedAt: "2026-08-01T12:00:00.000Z",
});

describe("task urgency", () => {
  const now = new Date(2026, 7, 8, 12, 0);

  it.each([
    ["2026-08-17", "safe"],
    ["2026-08-15", "approaching"],
    ["2026-08-12", "soon"],
    ["2026-08-10", "twoDays"],
    ["2026-08-09", "tomorrow"],
    ["2026-08-08", "today"],
    ["2026-08-07", "overdue"],
  ] as const)("maps %s to %s", (dueDate, expected) => {
    expect(getTaskUrgency(task(dueDate), now)).toBe(expected);
  });

  it("uses the actual time for a timed deadline", () => {
    expect(getTaskUrgency(task("2026-08-08", "10:00"), now)).toBe("overdue");
    expect(getTaskUrgency(task("2026-08-08", "23:59"), now)).toBe("today");
  });

  it("lets completion override an overdue deadline", () => {
    expect(getTaskUrgency({ ...task("2026-08-01"), completed: true }, now)).toBe("completed");
  });
});
