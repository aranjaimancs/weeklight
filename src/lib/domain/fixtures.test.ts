import { describe, expect, it } from "vitest";
import { createDevelopmentSnapshot } from "./fixtures";

describe("development fixtures", () => {
  it("contains the four opt-in course examples and a timed assignment link", () => {
    const snapshot = createDevelopmentSnapshot(new Date(2026, 7, 10, 12));

    expect(snapshot.courses.map((course) => course.name)).toEqual([
      "ECON 410",
      "COMP 210",
      "BUSI 102",
      "HNUR 305",
    ]);
    expect(snapshot.tasks.find((task) => task.title === "Problem Set 4")).toMatchObject({
      dueDate: "2026-08-12",
      dueTime: "23:59",
      assignmentUrl: "https://canvas.school.edu/assignments/problem-set-4",
    });
    expect(snapshot.tasks.find((task) => task.title === "Quiz Review")?.dueDate).toBe("2026-08-11");
    expect(snapshot.tasks.find((task) => task.title === "Vocabulary Review")?.dueDate).toBe("2026-08-19");
  });
});
