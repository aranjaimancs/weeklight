import { z } from "zod";
import { fromDateKey } from "./dates";
import { COURSE_COLORS } from "./types";
import { normalizeAssignmentUrl } from "./urls";

const calendarDateSchema = z.string().refine(
  (value) => {
    try {
      fromDateKey(value);
      return true;
    } catch {
      return false;
    }
  },
  { message: "Choose a valid due date" },
);

const dueTimeSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => (value === undefined ? undefined : value?.trim() || null))
  .refine((value) => value == null || /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value), {
    message: "Choose a valid due time",
  });

const optionalText = (maximum: number) =>
  z
    .union([z.string().max(maximum), z.null()])
    .optional()
    .transform((value) => (value === undefined ? undefined : value?.trim() || null));

const assignmentUrlSchema = z
  .union([z.string().max(2_048), z.null()])
  .optional()
  .transform((value, context) => {
    if (value === undefined) return undefined;
    try {
      return normalizeAssignmentUrl(value);
    } catch {
      context.addIssue({ code: "custom", message: "Enter a valid assignment link" });
      return z.NEVER;
    }
  });

const taskFields = {
  title: z.string().trim().min(1, "Add a task name").max(180, "Keep the task name under 180 characters"),
  courseName: optionalText(80),
  dueDate: calendarDateSchema,
  dueTime: dueTimeSchema,
  assignmentUrl: assignmentUrlSchema,
  notes: optionalText(4_000),
};

export const createTaskSchema = z.object(taskFields).strict();

export const updateTaskSchema = z
  .object({
    title: taskFields.title.optional(),
    courseName: taskFields.courseName,
    dueDate: taskFields.dueDate.optional(),
    dueTime: taskFields.dueTime,
    assignmentUrl: taskFields.assignmentUrl,
    notes: taskFields.notes,
    completed: z.boolean().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, { message: "Change at least one detail" });

export const taskIdSchema = z.uuid("That task could not be found");

export const courseUpdateSchema = z
  .object({
    name: z.string().trim().min(1, "Add a course name").max(80).optional(),
    color: z.enum(COURSE_COLORS).optional(),
  })
  .strict()
  .refine((value) => value.name !== undefined || value.color !== undefined, {
    message: "Change the course name or color",
  });

export const preferencesSchema = z.object({ showCompleted: z.boolean() }).strict();

export const plannerCodeSchema = z.object({
  code: z.string().min(1, "Enter your planner code").max(256),
});

export type ValidCreateTask = {
  title: string;
  courseName?: string | null;
  dueDate: string;
  dueTime?: string | null;
  assignmentUrl?: string | null;
  notes?: string | null;
};

export type ValidUpdateTask = Partial<ValidCreateTask> & { completed?: boolean };
export type ValidCourseUpdate = { name?: string; color?: (typeof COURSE_COLORS)[number] };
