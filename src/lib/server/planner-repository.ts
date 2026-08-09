import type { SupabaseClient } from "@supabase/supabase-js";
import type { ValidPlannerBackup } from "@/lib/domain/backup";
import { sortTasks } from "@/lib/domain/tasks";
import {
  COURSE_COLORS,
  type Course,
  type CourseColor,
  type PlannerSnapshot,
  type PlannerTask,
} from "@/lib/domain/types";
import type { ValidCourseUpdate, ValidCreateTask, ValidUpdateTask } from "@/lib/domain/validation";
import { getSupabaseServerClient } from "./supabase";
import { DemoPlannerRepository } from "./demo-repository";

export type CourseRow = {
  id: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
};

export type TaskRow = {
  id: string;
  title: string;
  course_id: string | null;
  due_date: string;
  due_time: string | null;
  assignment_url: string | null;
  notes: string | null;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  course: CourseRow | null;
};

export class PlannerDataError extends Error {
  constructor(message = "We couldn't save that change. Check your connection and try again.") {
    super(message);
    this.name = "PlannerDataError";
  }
}

export function nextCourseColor(courseCount: number): CourseColor {
  return COURSE_COLORS[courseCount % COURSE_COLORS.length];
}

export function mapCourseRow(row: CourseRow): Course {
  const color = COURSE_COLORS.includes(row.color as CourseColor) ? (row.color as CourseColor) : "lavender";
  return {
    id: row.id,
    name: row.name,
    color,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapTaskRow(row: TaskRow): PlannerTask {
  return {
    id: row.id,
    title: row.title,
    courseId: row.course_id,
    course: row.course ? mapCourseRow(row.course) : null,
    dueDate: row.due_date,
    dueTime: row.due_time ? row.due_time.slice(0, 5) : null,
    assignmentUrl: row.assignment_url,
    notes: row.notes,
    completed: row.completed,
    completedAt: row.completed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface PlannerRepository {
  getSnapshot(): Promise<PlannerSnapshot>;
  createTask(input: ValidCreateTask): Promise<PlannerSnapshot>;
  updateTask(taskId: string, input: ValidUpdateTask): Promise<PlannerSnapshot>;
  deleteTask(taskId: string): Promise<PlannerSnapshot>;
  restoreTask(task: PlannerTask): Promise<PlannerSnapshot>;
  updateCourse(courseId: string, input: ValidCourseUpdate): Promise<PlannerSnapshot>;
  updatePreferences(showCompleted: boolean): Promise<PlannerSnapshot>;
  importBackup(backup: ValidPlannerBackup): Promise<PlannerSnapshot>;
}

function assertQuery(error: { message: string } | null): void {
  if (error) throw new PlannerDataError();
}

export class SupabasePlannerRepository implements PlannerRepository {
  constructor(private readonly client: SupabaseClient = getSupabaseServerClient()) {}

  async getSnapshot(): Promise<PlannerSnapshot> {
    const [tasksResult, coursesResult, preferencesResult] = await Promise.all([
      this.client
        .from("tasks")
        .select("*, course:courses(*)")
        .order("due_date", { ascending: true })
        .order("due_time", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: true }),
      this.client.from("courses").select("*").order("created_at", { ascending: true }),
      this.client.from("preferences").select("show_completed").eq("id", 1).maybeSingle(),
    ]);

    assertQuery(tasksResult.error);
    assertQuery(coursesResult.error);
    assertQuery(preferencesResult.error);

    const taskRows = (tasksResult.data ?? []) as unknown as TaskRow[];
    const courseRows = (coursesResult.data ?? []) as unknown as CourseRow[];
    const preference = preferencesResult.data as { show_completed?: boolean } | null;

    return {
      tasks: sortTasks(taskRows.map(mapTaskRow)),
      courses: courseRows.map(mapCourseRow),
      preferences: { showCompleted: preference?.show_completed ?? true },
      syncedAt: new Date().toISOString(),
    };
  }

  private async resolveCourse(courseName: string | null | undefined): Promise<string | null> {
    if (!courseName) return null;
    const trimmed = courseName.trim();
    const coursesResult = await this.client.from("courses").select("id, name, color, created_at, updated_at");
    assertQuery(coursesResult.error);
    const rows = (coursesResult.data ?? []) as unknown as CourseRow[];
    const existing = rows.find((row) => row.name.localeCompare(trimmed, undefined, { sensitivity: "accent" }) === 0);
    if (existing) return existing.id;

    const inserted = await this.client
      .from("courses")
      .insert({ name: trimmed, color: nextCourseColor(rows.length) })
      .select("id")
      .single();

    if (inserted.error) {
      const refreshed = await this.client.from("courses").select("id, name");
      assertQuery(refreshed.error);
      const raced = ((refreshed.data ?? []) as { id: string; name: string }[]).find(
        (row) => row.name.toLocaleLowerCase() === trimmed.toLocaleLowerCase(),
      );
      if (raced) return raced.id;
      throw new PlannerDataError();
    }
    return (inserted.data as { id: string }).id;
  }

  async createTask(input: ValidCreateTask): Promise<PlannerSnapshot> {
    const courseId = await this.resolveCourse(input.courseName);
    const result = await this.client.from("tasks").insert({
      title: input.title,
      course_id: courseId,
      due_date: input.dueDate,
      due_time: input.dueTime ?? null,
      assignment_url: input.assignmentUrl ?? null,
      notes: input.notes ?? null,
      completed: false,
      completed_at: null,
    });
    assertQuery(result.error);
    return this.getSnapshot();
  }

  async updateTask(taskId: string, input: ValidUpdateTask): Promise<PlannerSnapshot> {
    const changes: Record<string, string | boolean | null> = {};
    if (input.title !== undefined) changes.title = input.title;
    if (input.dueDate !== undefined) changes.due_date = input.dueDate;
    if (input.dueTime !== undefined) changes.due_time = input.dueTime;
    if (input.assignmentUrl !== undefined) changes.assignment_url = input.assignmentUrl;
    if (input.notes !== undefined) changes.notes = input.notes;
    if (input.courseName !== undefined) changes.course_id = await this.resolveCourse(input.courseName);
    if (input.completed !== undefined) {
      changes.completed = input.completed;
      changes.completed_at = input.completed ? new Date().toISOString() : null;
    }

    const result = await this.client.from("tasks").update(changes).eq("id", taskId);
    assertQuery(result.error);
    return this.getSnapshot();
  }

  async deleteTask(taskId: string): Promise<PlannerSnapshot> {
    const result = await this.client.from("tasks").delete().eq("id", taskId);
    assertQuery(result.error);
    return this.getSnapshot();
  }

  async restoreTask(task: PlannerTask): Promise<PlannerSnapshot> {
    const result = await this.client.from("tasks").insert({
      id: task.id,
      title: task.title,
      course_id: task.courseId,
      due_date: task.dueDate,
      due_time: task.dueTime,
      assignment_url: task.assignmentUrl,
      notes: task.notes,
      completed: task.completed,
      completed_at: task.completedAt,
      created_at: task.createdAt,
      updated_at: task.updatedAt,
    });
    assertQuery(result.error);
    return this.getSnapshot();
  }

  async updateCourse(courseId: string, input: ValidCourseUpdate): Promise<PlannerSnapshot> {
    const result = await this.client.from("courses").update(input).eq("id", courseId);
    assertQuery(result.error);
    return this.getSnapshot();
  }

  async updatePreferences(showCompleted: boolean): Promise<PlannerSnapshot> {
    const result = await this.client
      .from("preferences")
      .upsert({ id: 1, show_completed: showCompleted }, { onConflict: "id" });
    assertQuery(result.error);
    return this.getSnapshot();
  }

  async importBackup(backup: ValidPlannerBackup): Promise<PlannerSnapshot> {
    const result = await this.client.rpc("replace_planner_backup", { backup });
    assertQuery(result.error);
    return this.getSnapshot();
  }
}

let repository: PlannerRepository | undefined;

export function getPlannerRepository(): PlannerRepository {
  repository ??= process.env.WEEKLIGHT_DEMO_MODE === "true"
    ? new DemoPlannerRepository()
    : new SupabasePlannerRepository();
  return repository;
}
