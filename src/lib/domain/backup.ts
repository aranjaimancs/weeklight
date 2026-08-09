import { z } from "zod";
import type { PlannerBackup, PlannerSnapshot } from "./types";
import { COURSE_COLORS } from "./types";

const isoTimestamp = z.iso.datetime({ offset: true });
const uuid = z.uuid();

const backupCourseSchema = z.object({
  id: uuid,
  name: z.string().trim().min(1).max(80),
  color: z.enum(COURSE_COLORS),
  createdAt: isoTimestamp,
  updatedAt: isoTimestamp,
});

export const backupTaskSchema = z.object({
  id: uuid,
  title: z.string().trim().min(1).max(180),
  courseId: uuid.nullable(),
  course: z.null(),
  dueDate: z.iso.date(),
  dueTime: z.iso.time({ precision: -1 }).nullable(),
  assignmentUrl: z.url({ protocol: /^https?$/ }).nullable(),
  notes: z.string().max(4_000).nullable(),
  completed: z.boolean(),
  completedAt: isoTimestamp.nullable(),
  createdAt: isoTimestamp,
  updatedAt: isoTimestamp,
});

export const plannerBackupSchema = z
  .object({
    kind: z.literal("weeklight-planner-backup"),
    version: z.literal(1),
    exportedAt: isoTimestamp,
    tasks: z.array(backupTaskSchema).max(10_000),
    courses: z.array(backupCourseSchema).max(500),
    preferences: z.object({ showCompleted: z.boolean() }).strict(),
  })
  .strict()
  .superRefine((backup, context) => {
    const courseIds = new Set(backup.courses.map((course) => course.id));
    backup.tasks.forEach((task, index) => {
      if (task.courseId && !courseIds.has(task.courseId)) {
        context.addIssue({
          code: "custom",
          path: ["tasks", index, "courseId"],
          message: "A task points to a course that is not in this backup",
        });
      }
    });
  });

export function createPlannerBackup(snapshot: PlannerSnapshot, now = new Date()): PlannerBackup {
  return {
    kind: "weeklight-planner-backup",
    version: 1,
    exportedAt: now.toISOString(),
    tasks: snapshot.tasks.map((task) => ({ ...task, course: null })),
    courses: snapshot.courses.map((course) => ({ ...course })),
    preferences: { ...snapshot.preferences },
  };
}

export type ValidPlannerBackup = z.infer<typeof plannerBackupSchema>;
