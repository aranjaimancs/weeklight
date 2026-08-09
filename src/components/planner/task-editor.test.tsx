import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Course } from "@/lib/domain/types";
import { TaskEditor } from "./task-editor";

const courses: Course[] = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    name: "ECON 410",
    color: "lavender",
    createdAt: "2026-08-01T12:00:00.000Z",
    updatedAt: "2026-08-01T12:00:00.000Z",
  },
];

describe("task editor", () => {
  it("focuses the task, preselects a date, and submits a free course name", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(
      <TaskEditor open defaultDate="2026-08-12" courses={courses} onSave={onSave} onClose={vi.fn()} />,
    );

    await waitFor(() => expect(screen.getByLabelText("Task")).toHaveFocus());
    expect(screen.getByLabelText("Due Date")).toHaveValue("2026-08-12");
    await user.type(screen.getByLabelText("Task"), "Problem Set 4");
    await user.type(screen.getByLabelText("Course"), "COMP 210");
    await user.click(screen.getByRole("button", { name: "Add Task" }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Problem Set 4", courseName: "COMP 210", dueDate: "2026-08-12" }),
    );
  });

  it("shows a useful validation message for a malformed link", async () => {
    const user = userEvent.setup();
    render(<TaskEditor open defaultDate="2026-08-12" courses={courses} onSave={vi.fn()} onClose={vi.fn()} />);

    await user.type(screen.getByLabelText("Task"), "Problem Set 4");
    await user.type(screen.getByLabelText("Assignment Link — optional"), "javascript:alert(1)");
    await user.click(screen.getByRole("button", { name: "Add Task" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid assignment link");
  });

  it("closes with Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<TaskEditor open defaultDate="2026-08-12" courses={courses} onSave={vi.fn()} onClose={onClose} />);

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });
});
