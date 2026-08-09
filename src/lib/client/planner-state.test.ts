import { describe, expect, it } from "vitest";
import type { PlannerSnapshot, PlannerTask } from "@/lib/domain/types";
import {
  addOptimisticTask,
  removeTask,
  restoreTask,
  updateCourseInSnapshot,
  updateTaskInSnapshot,
} from "./planner-state";

const baseTask: PlannerTask = {
  id: "20000000-0000-4000-8000-000000000001",
  title: "Quiz Review",
  courseId: null,
  course: null,
  dueDate: "2026-08-10",
  dueTime: "14:00",
  assignmentUrl: null,
  notes: null,
  completed: false,
  completedAt: null,
  createdAt: "2026-08-08T12:00:00.000Z",
  updatedAt: "2026-08-08T12:00:00.000Z",
};

const snapshot: PlannerSnapshot = {
  tasks: [baseTask],
  courses: [],
  preferences: { showCompleted: true },
  syncedAt: "2026-08-08T12:00:00.000Z",
};

describe("optimistic planner state", () => {
  it("creates a task and an entered course immediately", () => {
    const next = addOptimisticTask(
      snapshot,
      { title: "Problem Set", courseName: "ECON 410", dueDate: "2026-08-12" },
      { taskId: "temp-task", courseId: "temp-course", now: new Date("2026-08-08T13:00:00Z") },
    );

    expect(next.tasks.find((task) => task.id === "temp-task")).toMatchObject({
      title: "Problem Set",
      courseId: "temp-course",
      course: { id: "temp-course", name: "ECON 410", color: "lavender" },
      dueTime: null,
    });
    expect(next.courses).toHaveLength(1);
  });

  it("reuses a course without case-sensitive duplicates", () => {
    const withCourse = addOptimisticTask(
      snapshot,
      { title: "Problem Set", courseName: "ECON 410", dueDate: "2026-08-12" },
      { taskId: "one", courseId: "course-one", now: new Date("2026-08-08T13:00:00Z") },
    );
    const next = addOptimisticTask(
      withCourse,
      { title: "Exam review", courseName: "econ 410", dueDate: "2026-08-14" },
      { taskId: "two", courseId: "unused", now: new Date("2026-08-08T14:00:00Z") },
    );

    expect(next.courses).toHaveLength(1);
    expect(next.tasks.find((task) => task.id === "two")?.courseId).toBe("course-one");
  });

  it("completes, uncompletes, and moves a task while preserving its time", () => {
    const completed = updateTaskInSnapshot(snapshot, baseTask.id, { completed: true }, new Date("2026-08-08T15:00:00Z"));
    expect(completed.tasks[0]).toMatchObject({ completed: true, completedAt: "2026-08-08T15:00:00.000Z" });

    const moved = updateTaskInSnapshot(completed, baseTask.id, { dueDate: "2026-08-13" });
    expect(moved.tasks[0]).toMatchObject({ dueDate: "2026-08-13", dueTime: "14:00" });

    const reopened = updateTaskInSnapshot(moved, baseTask.id, { completed: false });
    expect(reopened.tasks[0]).toMatchObject({ completed: false, completedAt: null });
  });

  it("removes and restores the exact deleted task", () => {
    const removed = removeTask(snapshot, baseTask.id);
    expect(removed.tasks).toEqual([]);
    expect(restoreTask(removed, baseTask).tasks[0]).toEqual(baseTask);
  });

  it("keeps task course badges synchronized with course edits", () => {
    const withCourse = addOptimisticTask(
      snapshot,
      { title: "Problem Set", courseName: "ECON 410", dueDate: "2026-08-12" },
      { taskId: "one", courseId: "course-one", now: new Date("2026-08-08T13:00:00Z") },
    );
    const next = updateCourseInSnapshot(withCourse, "course-one", { name: "ECON 411", color: "sage" });

    expect(next.courses[0]).toMatchObject({ name: "ECON 411", color: "sage" });
    expect(next.tasks.find((task) => task.id === "one")?.course).toMatchObject({
      name: "ECON 411",
      color: "sage",
    });
  });
});
