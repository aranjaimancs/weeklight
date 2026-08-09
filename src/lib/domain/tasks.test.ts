import { describe, expect, it } from "vitest";
import type { PlannerTask } from "./types";
import { groupAllTasks, sortTasks } from "./tasks";

const makeTask = (id: string, dueDate: string, dueTime: string | null, createdAt: string): PlannerTask => ({
  id,
  title: id,
  courseId: null,
  course: null,
  dueDate,
  dueTime,
  assignmentUrl: null,
  notes: null,
  completed: false,
  completedAt: null,
  createdAt,
  updatedAt: createdAt,
});

describe("task ordering", () => {
  it("sorts by date, timed work first, then creation order", () => {
    const tasks = [
      makeTask("untimed", "2026-08-10", null, "2026-08-01T08:00:00Z"),
      makeTask("later", "2026-08-10", "11:00", "2026-08-01T08:00:00Z"),
      makeTask("first", "2026-08-09", null, "2026-08-01T08:00:00Z"),
      makeTask("earlier", "2026-08-10", "09:00", "2026-08-02T08:00:00Z"),
    ];

    expect(sortTasks(tasks).map((item) => item.id)).toEqual(["first", "earlier", "later", "untimed"]);
  });

  it("groups unfinished tasks into the expected chronological sections", () => {
    const now = new Date(2026, 7, 10, 12);
    const groups = groupAllTasks([
      makeTask("overdue", "2026-08-09", null, "2026-08-01T08:00:00Z"),
      makeTask("today", "2026-08-10", null, "2026-08-01T08:00:00Z"),
      makeTask("tomorrow", "2026-08-11", null, "2026-08-01T08:00:00Z"),
      makeTask("week", "2026-08-15", null, "2026-08-01T08:00:00Z"),
      makeTask("later", "2026-08-16", null, "2026-08-01T08:00:00Z"),
    ], now);

    expect(groups.map((group) => [group.label, group.tasks.map((item) => item.id)])).toEqual([
      ["Overdue", ["overdue"]],
      ["Today", ["today"]],
      ["Tomorrow", ["tomorrow"]],
      ["This Week", ["week"]],
      ["Later", ["later"]],
    ]);
  });
});
