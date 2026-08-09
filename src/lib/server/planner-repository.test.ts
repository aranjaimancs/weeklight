import { describe, expect, it } from "vitest";
import { mapCourseRow, mapTaskRow, nextCourseColor } from "./planner-repository";

describe("planner repository mappings", () => {
  it("maps database names and second-precision times into planner fields", () => {
    const courseRow = {
      id: "10000000-0000-4000-8000-000000000001",
      name: "ECON 410",
      color: "lavender",
      created_at: "2026-08-01T12:00:00.000Z",
      updated_at: "2026-08-02T12:00:00.000Z",
    } as const;

    expect(
      mapTaskRow({
        id: "20000000-0000-4000-8000-000000000001",
        title: "Problem Set 4",
        course_id: courseRow.id,
        due_date: "2026-08-12",
        due_time: "23:59:00",
        assignment_url: "https://canvas.school.edu/a/4",
        notes: null,
        completed: false,
        completed_at: null,
        created_at: "2026-08-01T12:00:00.000Z",
        updated_at: "2026-08-02T12:00:00.000Z",
        course: courseRow,
      }),
    ).toMatchObject({
      courseId: courseRow.id,
      course: { name: "ECON 410", color: "lavender" },
      dueDate: "2026-08-12",
      dueTime: "23:59",
      assignmentUrl: "https://canvas.school.edu/a/4",
    });
    expect(mapCourseRow(courseRow).updatedAt).toBe("2026-08-02T12:00:00.000Z");
  });

  it("rotates predictably through the restrained course palette", () => {
    expect(nextCourseColor(0)).toBe("lavender");
    expect(nextCourseColor(6)).toBe("aqua");
    expect(nextCourseColor(7)).toBe("lavender");
  });
});
