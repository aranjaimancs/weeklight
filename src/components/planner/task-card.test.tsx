import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { PlannerTask } from "@/lib/domain/types";
import { TaskCard } from "./task-card";

const task: PlannerTask = {
  id: "20000000-0000-4000-8000-000000000001",
  title: "Problem Set 4",
  courseId: "10000000-0000-4000-8000-000000000001",
  course: {
    id: "10000000-0000-4000-8000-000000000001",
    name: "ECON 410",
    color: "lavender",
    createdAt: "2026-08-01T12:00:00.000Z",
    updatedAt: "2026-08-01T12:00:00.000Z",
  },
  dueDate: "2026-08-10",
  dueTime: "23:59",
  assignmentUrl: "https://canvas.school.edu/assignment/4",
  notes: null,
  completed: false,
  completedAt: null,
  createdAt: "2026-08-01T12:00:00.000Z",
  updatedAt: "2026-08-01T12:00:00.000Z",
};

describe("task card", () => {
  it("communicates course, time, and urgency without relying on color", () => {
    render(
      <TaskCard task={task} now={new Date(2026, 7, 9, 12)} onEdit={vi.fn()} onToggle={vi.fn()} />,
    );

    expect(screen.getByText("ECON 410")).toBeInTheDocument();
    expect(screen.getByText("11:59 PM")).toBeInTheDocument();
    expect(screen.getByText("Tomorrow")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Mark Problem Set 4 complete" })).not.toBeChecked();
  });

  it("keeps the assignment link separate from editing", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    render(<TaskCard task={task} now={new Date(2026, 7, 9)} onEdit={onEdit} onToggle={vi.fn()} />);

    const link = screen.getByRole("link", { name: "Open assignment for Problem Set 4" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await user.click(link);
    expect(onEdit).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Edit Problem Set 4" }));
    expect(onEdit).toHaveBeenCalledWith(task);
  });
});
