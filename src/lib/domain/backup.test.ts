import { describe, expect, it } from "vitest";
import type { Course, PlannerSnapshot, PlannerTask } from "./types";
import { createPlannerBackup, plannerBackupSchema } from "./backup";

const course: Course = {
  id: "10000000-0000-4000-8000-000000000001",
  name: "ECON 410",
  color: "lavender",
  createdAt: "2026-08-01T12:00:00.000Z",
  updatedAt: "2026-08-01T12:00:00.000Z",
};

const task: PlannerTask = {
  id: "20000000-0000-4000-8000-000000000001",
  title: "Problem Set 4",
  courseId: course.id,
  course,
  dueDate: "2026-08-12",
  dueTime: "23:59",
  assignmentUrl: "https://canvas.school.edu/assignments/4",
  notes: null,
  completed: false,
  completedAt: null,
  createdAt: "2026-08-01T12:00:00.000Z",
  updatedAt: "2026-08-01T12:00:00.000Z",
};

const snapshot: PlannerSnapshot = {
  tasks: [task],
  courses: [course],
  preferences: { showCompleted: true },
  syncedAt: "2026-08-08T12:00:00.000Z",
};

describe("planner backups", () => {
  it("creates a versioned backup without duplicating nested course data", () => {
    const backup = createPlannerBackup(snapshot, new Date("2026-08-08T14:00:00.000Z"));

    expect(backup).toMatchObject({
      kind: "weeklight-planner-backup",
      version: 1,
      exportedAt: "2026-08-08T14:00:00.000Z",
      preferences: { showCompleted: true },
    });
    expect(backup.tasks[0].course).toBeNull();
    expect(plannerBackupSchema.parse(backup)).toEqual(backup);
  });

  it("rejects a task that references a course missing from the backup", () => {
    const backup = createPlannerBackup(snapshot);
    backup.courses = [];

    expect(() => plannerBackupSchema.parse(backup)).toThrow("course that is not in this backup");
  });

  it.each([
    { kind: "unknown", version: 1, tasks: [], courses: [], preferences: { showCompleted: true } },
    { kind: "weeklight-planner-backup", version: 99, tasks: [], courses: [], preferences: { showCompleted: true } },
    { kind: "weeklight-planner-backup", version: 1, tasks: "broken", courses: [], preferences: { showCompleted: true } },
  ])("rejects malformed replacement data", (value) => {
    expect(() => plannerBackupSchema.parse(value)).toThrow();
  });
});
