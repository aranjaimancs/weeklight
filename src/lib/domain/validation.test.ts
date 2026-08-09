import { describe, expect, it } from "vitest";
import { COURSE_COLORS } from "./types";
import { courseUpdateSchema, createTaskSchema, updateTaskSchema } from "./validation";

describe("task validation", () => {
  it("trims user input and normalizes a safe assignment link", () => {
    expect(
      createTaskSchema.parse({
        title: "  Problem Set 4  ",
        courseName: "  ECON 410 ",
        dueDate: "2026-08-12",
        dueTime: "23:59",
        assignmentUrl: "canvas.school.edu/assignments/4",
        notes: "  Show every step.  ",
      }),
    ).toEqual({
      title: "Problem Set 4",
      courseName: "ECON 410",
      dueDate: "2026-08-12",
      dueTime: "23:59",
      assignmentUrl: "https://canvas.school.edu/assignments/4",
      notes: "Show every step.",
    });
  });

  it.each([
    [{ title: "", dueDate: "2026-08-12" }, "Add a task name"],
    [{ title: "Read", dueDate: "2026-02-30" }, "Choose a valid due date"],
    [{ title: "Read", dueDate: "2026-08-12", dueTime: "25:00" }, "Choose a valid due time"],
    [{ title: "Read", dueDate: "2026-08-12", assignmentUrl: "javascript:alert(1)" }, "Enter a valid assignment link"],
  ])("rejects invalid task input %#", (input, message) => {
    expect(() => createTaskSchema.parse(input)).toThrow(message);
  });

  it("rejects an update with no changes", () => {
    expect(() => updateTaskSchema.parse({})).toThrow("Change at least one detail");
  });
});

describe("course validation", () => {
  it("accepts only the controlled course palette", () => {
    expect(courseUpdateSchema.parse({ name: "  COMP 210 ", color: COURSE_COLORS[1] })).toEqual({
      name: "COMP 210",
      color: "blue",
    });
    expect(() => courseUpdateSchema.parse({ color: "neon-green" })).toThrow();
  });
});
