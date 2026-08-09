import type { ValidPlannerBackup } from "@/lib/domain/backup";
import { createDevelopmentSnapshot } from "@/lib/domain/fixtures";
import type { PlannerSnapshot, PlannerTask } from "@/lib/domain/types";
import type { ValidCourseUpdate, ValidCreateTask, ValidUpdateTask } from "@/lib/domain/validation";
import { addOptimisticTask, removeTask, restoreTask, updateCourseInSnapshot, updateTaskInSnapshot } from "@/lib/client/planner-state";
import type { PlannerRepository } from "./planner-repository";

export class DemoPlannerRepository implements PlannerRepository {
  private snapshot = createDevelopmentSnapshot();

  private current(): PlannerSnapshot {
    this.snapshot = { ...this.snapshot, syncedAt: new Date().toISOString() };
    return structuredClone(this.snapshot);
  }

  async getSnapshot() { return this.current(); }

  async createTask(input: ValidCreateTask) {
    this.snapshot = addOptimisticTask(this.snapshot, input, {
      taskId: crypto.randomUUID(),
      courseId: crypto.randomUUID(),
    });
    return this.current();
  }

  async updateTask(taskId: string, input: ValidUpdateTask) {
    this.snapshot = updateTaskInSnapshot(this.snapshot, taskId, input);
    return this.current();
  }

  async deleteTask(taskId: string) {
    this.snapshot = removeTask(this.snapshot, taskId);
    return this.current();
  }

  async restoreTask(task: PlannerTask) {
    this.snapshot = restoreTask(this.snapshot, task);
    return this.current();
  }

  async updateCourse(courseId: string, input: ValidCourseUpdate) {
    this.snapshot = updateCourseInSnapshot(this.snapshot, courseId, input);
    return this.current();
  }

  async updatePreferences(showCompleted: boolean) {
    this.snapshot = { ...this.snapshot, preferences: { showCompleted } };
    return this.current();
  }

  async importBackup(backup: ValidPlannerBackup) {
    const courses = backup.courses.map((course) => ({ ...course }));
    this.snapshot = {
      courses,
      tasks: backup.tasks.map((task) => ({
        ...task,
        course: courses.find((course) => course.id === task.courseId) ?? null,
      })),
      preferences: { ...backup.preferences },
      syncedAt: new Date().toISOString(),
    };
    return this.current();
  }
}
