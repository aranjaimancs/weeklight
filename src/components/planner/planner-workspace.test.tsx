import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PlannerSnapshot, PlannerTask } from "@/lib/domain/types";
import { PlannerWorkspace } from "./planner-workspace";

const task: PlannerTask = {
  id: "20000000-0000-4000-8000-000000000001",
  title: "Quiz Review",
  courseId: null,
  course: null,
  dueDate: "2026-08-10",
  dueTime: null,
  assignmentUrl: null,
  notes: null,
  completed: false,
  completedAt: null,
  createdAt: "2026-08-01T12:00:00.000Z",
  updatedAt: "2026-08-01T12:00:00.000Z",
};

const initialSnapshot: PlannerSnapshot = {
  tasks: [task],
  courses: [],
  preferences: { showCompleted: true },
  syncedAt: "2026-08-08T12:00:00.000Z",
};

describe("planner workspace", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("adds a task optimistically and reconciles with the saved snapshot", async () => {
    const user = userEvent.setup();
    const savedTask = { ...task, id: "20000000-0000-4000-8000-000000000002", title: "Problem Set 4", dueDate: "2026-08-12" };
    const fetchSpy = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ...initialSnapshot, tasks: [task, savedTask] }), { status: 201 }),
    );
    vi.stubGlobal("fetch", fetchSpy);
    render(<PlannerWorkspace initialSnapshot={initialSnapshot} initialNow={new Date(2026, 7, 10, 12)} />);

    await user.click(screen.getByRole("button", { name: "Add Task" }));
    await user.type(screen.getByLabelText("Task"), "Problem Set 4");
    await user.clear(screen.getByLabelText("Due Date"));
    await user.type(screen.getByLabelText("Due Date"), "2026-08-12");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Add Task" }));

    expect(await screen.findAllByText("Problem Set 4")).not.toHaveLength(0);
    expect(fetchSpy).toHaveBeenCalledWith("/api/tasks", expect.objectContaining({ method: "POST" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("uses N outside form fields and groups work in All Tasks", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn());
    render(<PlannerWorkspace initialSnapshot={initialSnapshot} initialNow={new Date(2026, 7, 10, 12)} />);

    await user.keyboard("n");
    expect(screen.getByRole("dialog", { name: "New task" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "All Tasks" }));

    expect(screen.getByRole("heading", { name: "Today" })).toBeInTheDocument();
    expect(screen.getAllByText("Quiz Review").length).toBeGreaterThan(0);
  });

  it("completes a task immediately and supports delete Undo", async () => {
    const user = userEvent.setup();
    const completedTask = { ...task, completed: true, completedAt: "2026-08-10T13:00:00.000Z" };
    const fetchSpy = vi.fn((path: string, init?: RequestInit) => {
      if (path.includes(task.id) && init?.method === "PATCH") {
        return Promise.resolve(new Response(JSON.stringify({ ...initialSnapshot, tasks: [completedTask] })));
      }
      if (path.includes(task.id) && init?.method === "DELETE") {
        return Promise.resolve(new Response(JSON.stringify({ ...initialSnapshot, tasks: [] })));
      }
      if (path === "/api/tasks/restore") {
        return Promise.resolve(new Response(JSON.stringify(initialSnapshot)));
      }
      return Promise.resolve(new Response(JSON.stringify(initialSnapshot)));
    });
    vi.stubGlobal("fetch", fetchSpy);
    render(<PlannerWorkspace initialSnapshot={initialSnapshot} initialNow={new Date(2026, 7, 10, 12)} />);

    await user.click(screen.getAllByRole("checkbox", { name: "Mark Quiz Review complete" })[0]);
    await waitFor(() => expect(screen.getAllByRole("checkbox", { name: "Mark Quiz Review incomplete" })[0]).toBeChecked());

    await user.click(screen.getAllByRole("button", { name: "Edit Quiz Review" })[0]);
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByText("Task deleted")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Undo" }));

    await waitFor(() => expect(screen.getAllByText("Quiz Review").length).toBeGreaterThan(0));
    expect(fetchSpy).toHaveBeenCalledWith("/api/tasks/restore", expect.objectContaining({ method: "POST" }));
  });

  it("navigates to next week and returns to today", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn());
    render(<PlannerWorkspace initialSnapshot={initialSnapshot} initialNow={new Date(2026, 7, 10, 12)} />);

    expect(screen.getByText("August 9–15, 2026")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next week" }));
    expect(screen.getByText("August 16–22, 2026")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Today" }));
    expect(screen.getByText("August 9–15, 2026")).toBeInTheDocument();
  });
});
