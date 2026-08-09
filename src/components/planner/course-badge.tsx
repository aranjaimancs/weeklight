import type { Course } from "@/lib/domain/types";

export function CourseBadge({ course }: { course: Course }) {
  return (
    <span className="course-badge" data-course-color={course.color}>
      <span className="course-dot" aria-hidden="true" />
      {course.name}
    </span>
  );
}
