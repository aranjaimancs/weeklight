import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PlannerTask } from "@/lib/domain/types";
import { AllTasksView } from "./all-tasks-view";

function makeTask(id: string, dueDate: string, completed = false): PlannerTask {
  return {
    id,
    title: id,
    courseId: null,
    course: null,
    dueDate,
    dueTime: null,
    assignmentUrl: null,
    notes: null,
    completed,
    completedAt: completed ? "2026-08-08T14:00:00.000Z" : null,
    createdAt: "2026-08-01T12:00:00.000Z",
    updatedAt: "2026-08-01T12:00:00.000Z",
  };
}

describe("All Tasks due-date labels", () => {
  it("shows dates on individual cards while preserving section headings", () => {
    render(
      <AllTasksView
        tasks={[
          makeTask("Tomorrow assignment", "2026-08-10"),
          makeTask("Later this week", "2026-08-12"),
          makeTask("Finished assignment", "2026-08-08", true),
        ]}
        now={new Date(2026, 7, 9, 12)}
        showCompleted
        onEdit={vi.fn()}
        onToggle={vi.fn()}
      />,
    );

    expect(screen.getByText("Aug 10 (Tomorrow)")).toBeInTheDocument();
    expect(screen.getByText("Aug 12")).toBeInTheDocument();
    expect(screen.getByText("Aug 8")).toBeInTheDocument();
    expect(screen.queryByText("Coming soon")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tomorrow" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "This Week" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Completed" })).toBeInTheDocument();
  });
});
