import { sortTasks } from "@/lib/domain/tasks";
import {
  COURSE_COLORS,
  type Course,
  type PlannerSnapshot,
  type PlannerTask,
} from "@/lib/domain/types";
import type { ValidCreateTask, ValidCourseUpdate, ValidUpdateTask } from "@/lib/domain/validation";

type OptimisticIds = {
  taskId: string;
  courseId: string;
  now?: Date;
};

function sameCourseName(left: string, right: string): boolean {
  return left.localeCompare(right, undefined, { sensitivity: "accent" }) === 0;
}

export function addOptimisticTask(
  snapshot: PlannerSnapshot,
  input: ValidCreateTask,
  { taskId, courseId, now = new Date() }: OptimisticIds,
): PlannerSnapshot {
  const timestamp = now.toISOString();
  const enteredCourse = input.courseName?.trim();
  let courses = snapshot.courses;
  let course: Course | null = null;

  if (enteredCourse) {
    course = courses.find((item) => sameCourseName(item.name, enteredCourse)) ?? null;
    if (!course) {
      course = {
        id: courseId,
        name: enteredCourse,
        color: COURSE_COLORS[courses.length % COURSE_COLORS.length],
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      courses = [...courses, course];
    }
  }

  const task: PlannerTask = {
    id: taskId,
    title: input.title,
    courseId: course?.id ?? null,
    course,
    dueDate: input.dueDate,
    dueTime: input.dueTime ?? null,
    assignmentUrl: input.assignmentUrl ?? null,
    notes: input.notes ?? null,
    completed: false,
    completedAt: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  return { ...snapshot, tasks: sortTasks([...snapshot.tasks, task]), courses };
}

export function updateTaskInSnapshot(
  snapshot: PlannerSnapshot,
  taskId: string,
  changes: ValidUpdateTask,
  now = new Date(),
): PlannerSnapshot {
  const tasks = snapshot.tasks.map((task) => {
    if (task.id !== taskId) return task;
    let course = task.course;
    if (changes.courseName !== undefined) {
      course = changes.courseName
        ? snapshot.courses.find((item) => sameCourseName(item.name, changes.courseName as string)) ?? task.course
        : null;
    }
    const completed = changes.completed ?? task.completed;

    return {
      ...task,
      title: changes.title ?? task.title,
      course,
      courseId: course?.id ?? null,
      dueDate: changes.dueDate ?? task.dueDate,
      dueTime: changes.dueTime !== undefined ? changes.dueTime ?? null : task.dueTime,
      assignmentUrl:
        changes.assignmentUrl !== undefined ? changes.assignmentUrl ?? null : task.assignmentUrl,
      notes: changes.notes !== undefined ? changes.notes ?? null : task.notes,
      completed,
      completedAt:
        changes.completed === undefined ? task.completedAt : completed ? now.toISOString() : null,
      updatedAt: now.toISOString(),
    };
  });
  return { ...snapshot, tasks: sortTasks(tasks) };
}

export function removeTask(snapshot: PlannerSnapshot, taskId: string): PlannerSnapshot {
  return { ...snapshot, tasks: snapshot.tasks.filter((task) => task.id !== taskId) };
}

export function restoreTask(snapshot: PlannerSnapshot, task: PlannerTask): PlannerSnapshot {
  if (snapshot.tasks.some((item) => item.id === task.id)) return snapshot;
  return { ...snapshot, tasks: sortTasks([...snapshot.tasks, task]) };
}

export function updateCourseInSnapshot(
  snapshot: PlannerSnapshot,
  courseId: string,
  changes: ValidCourseUpdate,
): PlannerSnapshot {
  const courses = snapshot.courses.map((course) =>
    course.id === courseId ? { ...course, ...changes, updatedAt: new Date().toISOString() } : course,
  );
  const updatedCourse = courses.find((course) => course.id === courseId) ?? null;
  return {
    ...snapshot,
    courses,
    tasks: snapshot.tasks.map((task) =>
      task.courseId === courseId ? { ...task, course: updatedCourse } : task,
    ),
  };
}
