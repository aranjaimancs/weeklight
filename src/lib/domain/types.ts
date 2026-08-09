export const COURSE_COLORS = [
  "lavender",
  "blue",
  "rose",
  "peach",
  "sage",
  "lilac",
  "aqua",
] as const;

export type CourseColor = (typeof COURSE_COLORS)[number];

export type Course = {
  id: string;
  name: string;
  color: CourseColor;
  createdAt: string;
  updatedAt: string;
};

export type PlannerTask = {
  id: string;
  title: string;
  courseId: string | null;
  course: Course | null;
  dueDate: string;
  dueTime: string | null;
  assignmentUrl: string | null;
  notes: string | null;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Preferences = {
  showCompleted: boolean;
};

export type PlannerSnapshot = {
  tasks: PlannerTask[];
  courses: Course[];
  preferences: Preferences;
  syncedAt: string;
};

export type TaskFields = {
  title: string;
  courseName?: string | null;
  dueDate: string;
  dueTime?: string | null;
  assignmentUrl?: string | null;
  notes?: string | null;
};

export type CreateTaskInput = TaskFields;
export type UpdateTaskInput = Partial<TaskFields> & {
  completed?: boolean;
};

export type PlannerBackup = {
  kind: "weeklight-planner-backup";
  version: 1;
  exportedAt: string;
  tasks: PlannerTask[];
  courses: Course[];
  preferences: Preferences;
};
