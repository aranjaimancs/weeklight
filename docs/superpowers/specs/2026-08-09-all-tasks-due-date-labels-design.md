# All Tasks due-date labels

## Goal

Make each task's due date immediately visible in the All Tasks view without changing the weekly planner or the existing All Tasks section headings.

## Behavior

- Each task card rendered by All Tasks shows its due date as `MMM d`, for example `Aug 12`.
- A task due on the calendar day after `now` shows `MMM d (Tomorrow)`, for example `Aug 10 (Tomorrow)`.
- Today, overdue, later, and completed tasks show only their formatted due date.
- Section headings such as `Overdue`, `Today`, `Tomorrow`, `This Week`, `Later`, and `Completed` remain unchanged.
- Cards in the desktop and mobile weekly views continue to show the existing urgency wording.

## Design

`TaskCard` receives an optional presentation label. When present, that label replaces the default urgency text while preserving the existing urgency color and card styling. `AllTasksView` derives the label from each task's date and its existing `now` prop, then supplies it to every active and completed card. Other callers omit the label and retain current behavior.

This keeps date formatting local to the view that requested it, avoids duplicating task-card markup, and prevents a global change to weekly cards.

## Testing

- Add a component test proving All Tasks renders `Aug 12` for a normal task and `Aug 10 (Tomorrow)` for a task due tomorrow.
- Assert the existing section headings remain present.
- Keep the existing task-card test as regression coverage for default urgency wording.
- Run the focused tests, full test suite, lint, typecheck, and production build.
