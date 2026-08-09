import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { PlannerTask } from "@/lib/domain/types";
import { WeekView } from "./week-view";

const task: PlannerTask = {
  id: "20000000-0000-4000-8000-000000000001",
  title: "Case Reading",
  courseId: null,
  course: null,
  dueDate: "2026-08-14",
  dueTime: null,
  assignmentUrl: null,
  notes: null,
  completed: false,
  completedAt: null,
  createdAt: "2026-08-01T12:00:00.000Z",
  updatedAt: "2026-08-01T12:00:00.000Z",
};

describe("week view", () => {
  it("renders a seven-day desktop agenda and vertical mobile sections", () => {
    render(
      <WeekView
        weekStart={new Date(2026, 7, 9, 12)}
        tasks={[task]}
        showCompleted
        now={new Date(2026, 7, 10, 12)}
        onAdd={vi.fn()}
        onEdit={vi.fn()}
        onToggle={vi.fn()}
        onMove={vi.fn()}
      />,
    );

    expect(screen.getByTestId("desktop-week").querySelectorAll("[data-day-column]")).toHaveLength(7);
    expect(screen.getByTestId("mobile-week").querySelectorAll("[data-mobile-day]")).toHaveLength(7);
    expect(screen.getAllByText("Case Reading")).toHaveLength(2);
    expect(screen.getAllByText("No assignments").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Today").length).toBeGreaterThan(0);
  });

  it("preselects the empty day from its add action", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(
      <WeekView
        weekStart={new Date(2026, 7, 9, 12)}
        tasks={[]}
        showCompleted
        now={new Date(2026, 7, 10, 12)}
        onAdd={onAdd}
        onEdit={vi.fn()}
        onToggle={vi.fn()}
        onMove={vi.fn()}
      />,
    );

    await user.click(screen.getByTestId("desktop-week").querySelector<HTMLButtonElement>('[data-add-date="2026-08-09"]')!);
    expect(onAdd).toHaveBeenCalledWith("2026-08-09");
  });

  it("moves a dragged desktop task to the dropped day", () => {
    const onMove = vi.fn();
    const data: Record<string, string> = {};
    const dataTransfer = {
      effectAllowed: "none",
      dropEffect: "none",
      setData: (type: string, value: string) => { data[type] = value; },
      getData: (type: string) => data[type] ?? "",
    };
    render(
      <WeekView
        weekStart={new Date(2026, 7, 9, 12)}
        tasks={[{ ...task, dueDate: "2026-08-11", dueTime: "14:30" }]}
        showCompleted
        now={new Date(2026, 7, 10, 12)}
        onAdd={vi.fn()}
        onEdit={vi.fn()}
        onToggle={vi.fn()}
        onMove={onMove}
      />,
    );

    const desktop = screen.getByTestId("desktop-week");
    const card = desktop.querySelector('[draggable="true"]')!;
    const target = desktop.querySelector('[data-add-date="2026-08-13"]')!.closest("[data-day-column]")!;
    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.dragOver(target, { dataTransfer });
    fireEvent.drop(target, { dataTransfer });

    expect(onMove).toHaveBeenCalledWith(task.id, "2026-08-13");
  });
});
